import { readFileSync, writeFileSync, copyFileSync, unlinkSync, existsSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const metadata = 'src/data/protected.json';
const originalMetadata = readFileSync(metadata);
const files = [
  ['tests/fixtures/sample-note.md', 'src/content/notes/sample-note.md'],
  ['tests/fixtures/test-pixel.png', 'src/content/notes/test-pixel.png'],
  ['tests/fixtures/published-protected-sample.json', 'public/protected/sample-protected.json'],
];
for (const [source, target] of files) {
  if (!existsSync(source) || existsSync(target)) throw new Error(`Unexpected test fixture state: ${source} -> ${target}`);
}
let result = 1;
const run = (command, args) => {
  const proc = spawnSync(command, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (proc.error) throw proc.error;
  return proc.status ?? 1;
};
try {
  mkdirSync('public/protected', { recursive: true });
  for (const [source, target] of files) copyFileSync(source, target);
  writeFileSync(metadata, readFileSync('tests/fixtures/protected-entries.json'));
  result = run('npm', ['run', 'build']);
  if (result === 0) result = run('node', ['node_modules/@playwright/test/cli.js', 'test']);
} finally {
  writeFileSync(metadata, originalMetadata);
  for (const [, target] of files) if (existsSync(target)) unlinkSync(target);
  const productionBuild = run('npm', ['run', 'build']);
  if (productionBuild !== 0) result = productionBuild;
}
process.exitCode = result;
