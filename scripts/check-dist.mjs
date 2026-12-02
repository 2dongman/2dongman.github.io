import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
const sentinels = ['DRAFT_VERIFICATION_SENTINEL_8937', 'sample-draft', 'PROTECTED_SAMPLE_8164', 'This is a harmless encrypted attachment sample.'];
async function scan(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) await scan(file);
    else {
      if (sentinels.some(marker => file.includes(marker))) throw new Error(`Draft path leaked: ${file}`);
      const data = await readFile(file);
      for (const marker of sentinels) if (data.includes(Buffer.from(marker))) throw new Error(`Draft marker leaked: ${file}`);
    }
  }
}
await scan(root);
for (const file of ['rss.xml', 'sitemap-0.xml']) {
  const contents = await readFile(path.join(root, file), 'utf8');
  if (contents.includes('sample-protected')) throw new Error(`Protected fixture leaked into ${file}`);
}
const projectSample = await readFile(path.join(root, 'projects', 'sample-project', 'index.html'), 'utf8').catch(error => error.code === 'ENOENT' ? '' : Promise.reject(error));
if (projectSample.includes('Empty sample section')) throw new Error('Empty project section was not removed.');
const noteSample = await readFile(path.join(root, 'notes', 'sample-note', 'index.html'), 'utf8').catch(error => error.code === 'ENOENT' ? '' : Promise.reject(error));
if (noteSample && (!noteSample.includes('show-line-numbers') || !noteSample.includes('highlighted-line') || !noteSample.includes('class="katex"') || !noteSample.includes('<figcaption>Sample caption</figcaption>'))) throw new Error('Sample code, math, or image caption rendering failed.');
console.log('Draft and protected fixture plaintext is absent; protected URLs are absent from RSS and sitemap.');
