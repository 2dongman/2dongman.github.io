import { readFile, readdir, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

// Resolve the parser through sanitize-html, which declares it as a dependency.
const requireFromSanitizer = createRequire(import.meta.resolve('sanitize-html'));
const { parseDocument } = requireFromSanitizer('htmlparser2');
const root = path.resolve('dist');
const base = `/${(process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '')}`.replace(/^\/$/, '');
const documents = [];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(file);
    else if (entry.name.endsWith('.html')) documents.push(file);
  }
}
await walk(root);
const idCache = new Map();
async function parse(file) {
  if (idCache.has(file)) return idCache.get(file);
  const doc = parseDocument(await readFile(file, 'utf8'));
  const ids = new Set(), links = [];
  const visit = node => {
    if (node.attribs?.id) ids.add(node.attribs.id);
    if (node.name === 'a' && node.attribs?.href) links.push(node.attribs.href);
    if (node.name === 'img' && node.attribs?.src) links.push(node.attribs.src);
    for (const child of node.children || []) visit(child);
  };
  visit(doc); const result = { ids, links }; idCache.set(file, result); return result;
}
const failures = [];
for (const file of documents) {
  const rel = path.relative(root, file).split(path.sep).join('/');
  const virtualPath = rel.endsWith('/index.html') ? rel.slice(0, -10) : rel;
  const origin = `https://archive.invalid${base}/${virtualPath}`;
  for (const reference of (await parse(file)).links) {
    let url; try { url = new URL(reference, origin); } catch { failures.push(`${rel}: invalid URL`); continue; }
    if (url.origin !== 'https://archive.invalid') continue;
    if (base && url.pathname !== base && !url.pathname.startsWith(`${base}/`)) { failures.push(`${rel}: outside base ${reference}`); continue; }
    let pathname; try { pathname = decodeURIComponent(url.pathname.slice(base.length)); } catch { failures.push(`${rel}: invalid encoding`); continue; }
    let target = path.resolve(root, `.${pathname}`);
    if (target !== root && !target.startsWith(root + path.sep)) { failures.push(`${rel}: invalid path`); continue; }
    let info = await stat(target).catch(() => null);
    if (info?.isDirectory()) { target = path.join(target, 'index.html'); info = await stat(target).catch(() => null); }
    if (!info?.isFile()) { failures.push(`${rel}: missing ${reference}`); continue; }
    if (url.hash && target.endsWith('.html')) {
      let id; try { id = decodeURIComponent(url.hash.slice(1)); } catch { failures.push(`${rel}: invalid fragment`); continue; }
      if (id && !(await parse(target)).ids.has(id)) failures.push(`${rel}: missing anchor ${reference}`);
    }
  }
}
if (failures.length) throw new Error(`Internal link validation failed:\n${failures.join('\n')}`);
console.log(`Verified internal links and images in ${documents.length} HTML pages.`);
