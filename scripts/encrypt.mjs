import { readFile, writeFile, mkdir, realpath, stat } from 'node:fs/promises';
import { randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { emitKeypressEvents } from 'node:readline';
import path from 'node:path';

// Input must be a single explicitly reviewed Markdown file outside the public project.
const [input, slug, option] = process.argv.slice(2);
if (!input || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug || '')) throw new Error('Usage: npm run encrypt -- <reviewed-private-markdown> <slug>');
if (option && option !== '--replace') throw new Error('Unrecognized option.');
const project = await realpath(process.cwd());
const file = await realpath(input);
const relative = path.relative(project, file);
if (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative)) throw new Error('Source must be outside the public project.');
if (path.extname(file).toLowerCase() !== '.md') throw new Error('Only Markdown files are supported.');
if (!process.stdin.isTTY) throw new Error('Enter the password interactively in a terminal.');

const text = await readFile(file, 'utf8');
if (Buffer.byteLength(text) > 1024 * 1024) throw new Error('Source exceeds 1 MiB.');
if (/\b(?:flag|dh|ctf)\{[^}\r\n]+\}/i.test(text)) throw new Error('Possible flag detected; do not publish this content.');
const sourceDir = await realpath(path.dirname(file));
const assets = new Map();
const html = sanitizeHtml(await marked.parse(text), {
  allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'h1', 'h2', 'details', 'summary'],
  allowedAttributes: { a: ['href', 'title', 'data-asset'], img: ['data-asset', 'alt', 'title'], code: ['class'] },
  allowedSchemes: ['https', 'http', 'mailto'],
  transformTags: {
    img: (name, attrs) => {
      if (!attrs.src || /^(?:[a-z]+:|\/|\\|#)/i.test(attrs.src)) throw new Error('Images must be local files inside the private source directory.');
      const key = `asset-${assets.size}`; assets.set(key, attrs.src);
      return { tagName: name, attribs: { 'data-asset': key, alt: attrs.alt || '', ...(attrs.title ? { title: attrs.title } : {}) } };
    },
    a: (name, attrs) => {
      const href = attrs.href || '';
      if (href && !/^(?:https?:|mailto:|#)/i.test(href)) {
        const key = `asset-${assets.size}`; assets.set(key, href);
        return { tagName: name, attribs: { 'data-asset': key, ...(attrs.title ? { title: attrs.title } : {}) } };
      }
      return { tagName: name, attribs: attrs };
    },
  },
});
const allowedTypes = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.pdf': 'application/pdf', '.txt': 'text/plain' };
const payloadAssets = {};
for (const [key, requested] of assets) {
  let decoded; try { decoded = decodeURIComponent(requested); } catch { throw new Error('Invalid asset path encoding.'); }
  const resolved = await realpath(path.resolve(sourceDir, decoded));
  const rel = path.relative(sourceDir, resolved);
  if (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel)) throw new Error('Assets must stay inside the private source directory.');
  const type = allowedTypes[path.extname(resolved).toLowerCase()];
  if (!type || (await stat(resolved)).size > 5 * 1024 * 1024) throw new Error('Unsupported asset or asset exceeds 5 MiB.');
  payloadAssets[key] = { type, name: path.basename(resolved), bytes: (await readFile(resolved)).toString('base64') };
}
process.stdout.write('Password (not displayed): ');
emitKeypressEvents(process.stdin); process.stdin.setRawMode(true); process.stdin.resume();
const password = await new Promise((resolve, reject) => {
  let value = '';
  process.stdin.on('keypress', function onKey(char, key) {
    if (key?.ctrl && key.name === 'c') { process.stdin.off('keypress', onKey); reject(new Error('Cancelled')); }
    else if (key?.name === 'return') { process.stdin.off('keypress', onKey); resolve(value); }
    else if (key?.name === 'backspace') value = value.slice(0, -1);
    else if (char && !key?.ctrl && !key?.meta) value += char;
  });
});
process.stdin.setRawMode(false); process.stdin.pause(); process.stdout.write('\n');
if (password.length < 16) throw new Error('Use a password of at least 16 characters.');
if (password.length > 1024) throw new Error('Password is too long.');
const salt = randomBytes(16), nonce = randomBytes(12), iterations = 600000;
const key = pbkdf2Sync(password, salt, iterations, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, nonce);
cipher.setAAD(Buffer.from(`archive-protected:2:${slug}`, 'utf8'));
const ciphertext = Buffer.concat([cipher.update(JSON.stringify({ html, assets: payloadAssets }), 'utf8'), cipher.final(), cipher.getAuthTag()]);
key.fill(0);
const outDir = path.join(project, 'public', 'protected'); await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, `${slug}.json`), JSON.stringify({ version: 2, kdf: 'PBKDF2-SHA-256', iterations, salt: salt.toString('base64'), nonce: nonce.toString('base64'), ciphertext: ciphertext.toString('base64') }), { flag: option === '--replace' ? 'w' : 'wx' });
console.log('Encrypted file created. Review metadata and deployment policy before publishing.');
