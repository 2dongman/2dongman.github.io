import { test, expect } from 'vitest';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

test('migration keeps samples private, copies local images and rejects impossible dates', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'archive-migration-'));
  try {
    const backup = path.join(root, 'backup');
    const output = path.join(root, 'output');
    await mkdir(backup); await mkdir(output);
    await writeFile(path.join(backup, 'image.png'), Buffer.from('sample-image'));
    await writeFile(path.join(backup, 'post.html'), '<div class="contents_style"><h2>Sample</h2><img src="image.png" alt="Example"></div>');
    const post = { slug: 'sample', title: 'Sample', visibility: 'public', source: 'post.html', createdDate: '2024-02-29' };
    const manifest = path.join(backup, 'manifest.json');
    const run = () => spawnSync(process.execPath, ['scripts/migrate-tistory.mjs', manifest, output], { cwd: process.cwd(), encoding: 'utf8' });
    await writeFile(manifest, JSON.stringify({ posts: [post] }));
    const success = run();
    expect(success.status, success.stderr).toBe(0);
    const result = await readFile(path.join(output, 'converted', 'sample.md'), 'utf8');
    expect(result).toContain('visibility: "private"');
    expect(result).toContain('draft: true');
    expect(result).toContain('../assets/sample/image-1.png');
    expect(await readFile(path.join(output, 'assets', 'sample', 'image-1.png'), 'utf8')).toBe('sample-image');
    post.createdDate = '2026-02-29';
    await writeFile(manifest, JSON.stringify({ posts: [post] }));
    const invalid = run();
    expect(invalid.status).not.toBe(0);
    expect(invalid.stderr).toContain('Invalid date');
  } finally { await rm(root, { recursive: true, force: true }); }
});
