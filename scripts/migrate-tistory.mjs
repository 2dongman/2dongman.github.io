import { readFile, writeFile, mkdir, realpath, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import TurndownService from 'turndown';

// Convert only files explicitly enumerated in a user-prepared manifest.
// Outputs stay outside this public repository and are never auto-published.
const [manifestArgument, outputArgument, option] = process.argv.slice(2);
if (!manifestArgument || !outputArgument) throw new Error('Usage: npm run migrate -- <manifest.json> <existing-private-output-directory>');
if (option && option !== '--download-public-images') throw new Error('Unrecognized option.');
const project = await realpath(process.cwd());
const manifestPath = await realpath(manifestArgument);
const backupRoot = await realpath(path.dirname(manifestPath));
const output = await realpath(outputArgument);
for (const candidate of [manifestPath, output]) {
  const rel = path.relative(project, candidate);
  if (!path.isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${path.sep}`)) throw new Error('Manifest and output must be outside the public project.');
}
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
if (!Array.isArray(manifest.posts)) throw new Error('Manifest must contain a posts array.');
const { parseDocument } = createRequire(import.meta.resolve('sanitize-html'))('htmlparser2');
const { getInnerHTML } = createRequire(import.meta.resolve('sanitize-html'))('domutils');
const converter = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' });
converter.addRule('preserveTables', { filter: 'table', replacement: (_content, node) => `\n\n${node.outerHTML}\n\n` });
const report = { converted: 0, needsReview: [], skipped: [] };
const filenames = new Set();
const inside = (root, candidate) => { const rel = path.relative(root, candidate); return !path.isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${path.sep}`); };
const imageExtensions = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp', 'image/avif': '.avif' };
const allowedImageHost = url => url.protocol === 'https:' && /(^|\.)(?:kakaocdn\.net|daumcdn\.net|tistory\.com)$/i.test(url.hostname) && !url.username && !url.password && (!url.port || url.port === '443');
async function getPublicImage(address) {
  let url = new URL(address);
  for (let redirects = 0; redirects < 4; redirects++) {
    if (!allowedImageHost(url)) throw new Error('Image host not in allowlist.');
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(12000) });
    if (response.status >= 300 && response.status < 400) {
      const next = response.headers.get('location'); if (!next) throw new Error('Invalid redirect.');
      url = new URL(next, url); continue;
    }
    if (!response.ok) throw new Error('Image download failed.');
    const mime = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
    const extension = imageExtensions[mime];
    if (!extension || Number(response.headers.get('content-length') || 0) > 10 * 1024 * 1024 || !response.body) throw new Error('Unsupported or oversized image.');
    const chunks = []; let size = 0;
    for await (const chunk of response.body) { size += chunk.length; if (size > 10 * 1024 * 1024) throw new Error('Image too large.'); chunks.push(Buffer.from(chunk)); }
    return { bytes: Buffer.concat(chunks), extension };
  }
  throw new Error('Too many image redirects.');
}
for (const post of manifest.posts) {
  if (!post || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug || '') || typeof post.title !== 'string' || !post.title.trim() || !['public', 'protected', 'private'].includes(post.visibility) || typeof post.source !== 'string') throw new Error('Invalid manifest entry.');
  const validDate = value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  };
  if (!validDate(post.createdDate) || (post.updatedDate != null && !validDate(post.updatedDate))) throw new Error(`Invalid date for ${post.slug}.`);
  if (filenames.has(post.slug)) throw new Error(`Duplicate slug: ${post.slug}`);
  filenames.add(post.slug);
  if (/(?:수료증|자격증|certificate)/i.test(post.title)) { report.skipped.push({ slug: post.slug, reason: 'Certificate content requires separate review.' }); continue; }
  let source;
  try { source = await realpath(path.resolve(backupRoot, post.source)); }
  catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
    report.skipped.push({ slug: post.slug, reason: 'Source file not found; restore it and review.' });
    continue;
  }
  const rel = path.relative(backupRoot, source);
  if (path.isAbsolute(rel) || rel === '..' || rel.startsWith(`..${path.sep}`)) throw new Error('Source files must be inside the backup directory.');
  const raw = await readFile(source, 'utf8');
  const document = parseDocument(raw);
  let article;
  const visit = node => {
    const classes = String(node.attribs?.class || '').split(/\s+/);
    if (!article && (classes.includes('tt_article_useless_p_margin') || classes.includes('article-view') || classes.includes('contents_style'))) article = node;
    for (const child of node.children || []) visit(child);
  };
  visit(document);
  if (!article) { report.skipped.push({ slug: post.slug, reason: 'Article content container not recognized; manual review required.' }); continue; }
  const images = [];
  const findImages = node => { if (node.name === 'img') images.push(node); for (const child of node.children || []) findImages(child); };
  findImages(article);
  let unresolvedImages = 0;
  for (let index = 0; index < images.length; index++) {
    const image = images[index];
    const address = image.attribs?.['data-original'] || image.attribs?.['data-src'] || image.attribs?.src;
    if (!address || address.startsWith('data:')) { unresolvedImages++; continue; }
    try {
      let asset;
      if (!/^(?:https?:)?\/\//i.test(address)) {
        const local = await realpath(path.resolve(path.dirname(source), decodeURIComponent(address.split('?')[0]))).catch(() => null);
        if (local && inside(backupRoot, local) && (await stat(local)).isFile() && (await stat(local)).size <= 10 * 1024 * 1024) {
          const extension = path.extname(local).toLowerCase();
          if (Object.values(imageExtensions).includes(extension) || extension === '.jpeg') asset = { bytes: await readFile(local), extension: extension === '.jpeg' ? '.jpg' : extension };
        }
      }
      if (!asset && option === '--download-public-images' && post.visibility === 'public' && post.originalUrl) asset = await getPublicImage(new URL(address, post.originalUrl).href);
      if (!asset) { unresolvedImages++; continue; }
      const imageDir = path.join(output, 'assets', post.slug); await mkdir(imageDir, { recursive: true });
      const realImageDir = await realpath(imageDir);
      if (!inside(output, realImageDir) || inside(project, realImageDir)) throw new Error('Unsafe image output directory.');
      const name = `image-${index + 1}${asset.extension}`;
      await writeFile(path.join(realImageDir, name), asset.bytes, { flag: 'wx' });
      image.attribs.src = `../assets/${post.slug}/${name}`;
      delete image.attribs['data-original']; delete image.attribs['data-src'];
    } catch { unresolvedImages++; }
  }
  const articleHtml = getInnerHTML(article);
  const markdown = converter.turndown(articleHtml);
  const frontmatter = {
    title: post.title, slug: post.slug, visibility: 'private', draft: true,
    originalVisibility: post.visibility, originalUrl: post.originalUrl || null,
    originalCategory: post.category || null, createdDate: post.createdDate,
    updatedDate: post.updatedDate || null, tags: Array.isArray(post.tags) ? post.tags : [],
  };
  // JSON is valid YAML and safely preserves quoted user-supplied strings.
  const contents = `---\n${Object.entries(frontmatter).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join('\n')}\n---\n\n${markdown}\n`;
  const targetDir = path.join(output, 'converted'); await mkdir(targetDir, { recursive: true });
  const realTargetDir = await realpath(targetDir);
  const fromOutput = path.relative(output, realTargetDir), fromProject = path.relative(project, realTargetDir);
  if (path.isAbsolute(fromOutput) || fromOutput === '..' || fromOutput.startsWith(`..${path.sep}`) || (!path.isAbsolute(fromProject) && fromProject !== '..' && !fromProject.startsWith(`..${path.sep}`))) throw new Error('Output must stay inside the private destination and outside the public project.');
  await writeFile(path.join(realTargetDir, `${post.slug}.md`), contents, { encoding: 'utf8', flag: 'wx' });
  report.converted++;
  report.needsReview.push({ slug: post.slug, unresolvedImages, reasons: ['Compare with source.', 'Review classification, dates, tags, links and public policy.', 'Verify every image and attachment before any public release.'] });
}
await writeFile(path.join(output, 'migration-report.json'), JSON.stringify(report, null, 2), { encoding: 'utf8', flag: 'wx' });
console.log(`Converted ${report.converted} entries; ${report.skipped.length} skipped. All output remains private and requires review.`);
