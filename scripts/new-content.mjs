import { mkdir, writeFile, realpath } from 'node:fs/promises';
import path from 'node:path';

const [type, slug, privateDirectory] = process.argv.slice(2);
const kinds = { note: 'notes', writeup: 'writeups', project: 'projects', experience: 'experience' };
if (!Object.hasOwn(kinds, type) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug || '') || !privateDirectory) {
  throw new Error('Usage: npm run new:<type> -- <slug> <private-directory>');
}
const project = await realpath(process.cwd());
const destination = await realpath(privateDirectory);
const relative = path.relative(project, destination);
if (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative)) {
  throw new Error('Drafts must be created outside the public project.');
}
const extra = {
  note: 'category: "Other"\nsubcategory: "Other"',
  writeup: 'platform: "Other"\ncategory: "Misc"',
  project: 'description: ""\ncategory: []\ntype: []\nstatus: Planned\ntechStack: []\nrepositories: []\nreports: []\nfeatured: false',
  experience: 'type: Other\nstartDate: ""',
}[type];
const body = type === 'project' ? '\n## My Contributions\n\n## Project Overview\n' : '\n## Overview\n';
const content = `---\ntitle: ""\nslug: "${slug}"\nvisibility: private\ndraft: true\npublishedDate: null\nupdatedDate: null\ntags: []\n${extra}\n---\n${body}`;
const dir = path.join(destination, kinds[type]);
await mkdir(dir, { recursive: true });
const file = path.join(dir, `${slug}.md`);
await writeFile(file, content, { encoding: 'utf8', flag: 'wx' });
console.log(`Created private draft: ${file}`);
