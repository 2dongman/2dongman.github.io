import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
const { parseDocument } = createRequire(import.meta.resolve('sanitize-html'))('htmlparser2');
const urls = new Set();
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(file);
    else if (entry.name.endsWith('.html')) {
      const doc = parseDocument(await readFile(file, 'utf8'));
      const visit = node => {
        const value = node.name === 'a' ? node.attribs?.href : node.name === 'img' ? node.attribs?.src : undefined;
        if (value && /^https?:\/\//i.test(value)) {
          const url = new URL(value); url.hash = ''; urls.add(url.href);
        }
        for (const child of node.children || []) visit(child);
      };
      visit(doc);
    }
  }
}
await walk('dist');
let broken = 0, uncertain = 0, checked = 0;
const queue = [...urls];
async function worker() {
  while (queue.length) {
    const url = queue.shift();
    try {
      let response = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(8000) });
      if (response.status === 405 || response.status === 501) response = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(8000) });
      checked++;
      if (response.status === 404 || response.status === 410) { broken++; console.error(`Broken link on ${new URL(url).origin} (${response.status})`); }
      else if (!response.ok) { uncertain++; console.warn(`Needs review on ${new URL(url).origin} (${response.status})`); }
    } catch { uncertain++; console.warn(`Could not verify host ${new URL(url).origin}`); }
  }
}
await Promise.all(Array.from({ length: Math.min(5, queue.length) }, worker));
console.log(`External links: ${checked} reached, ${broken} broken, ${uncertain} need review.`);
if (broken) process.exitCode = 1;
