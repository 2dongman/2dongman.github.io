import { test, expect } from 'vitest';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

test('migration reports missing sources, unrecognized articles and images while converting valid posts', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'archive-review-'));
  try {
    const backup = path.join(root, 'backup'), output = path.join(root, 'output');
    await mkdir(backup); await mkdir(output);
    await writeFile(path.join(backup, 'good.html'), '<div class="contents_style"><p>Example</p><img src="missing.png" alt="missing"></div>');
    await writeFile(path.join(backup, 'unknown.html'), '<main>Unknown layout</main>');
    const entry = (slug, source) => ({ slug, source, title: slug, visibility: 'public', createdDate: '2026-12-03' });
    const manifest = path.join(backup, 'manifest.json');
    await writeFile(manifest, JSON.stringify({ posts: [entry('missing', 'missing.html'), entry('unknown', 'unknown.html'), entry('good', 'good.html')] }));
    const result = spawnSync(process.execPath, ['scripts/migrate-tistory.mjs', manifest, output], { cwd: process.cwd(), encoding: 'utf8' });
    expect(result.status, result.stderr).toBe(0);
    const report = JSON.parse(await readFile(path.join(output, 'migration-report.json'), 'utf8'));
    expect(report.converted).toBe(1);
    expect(report.skipped.map(item => item.slug)).toEqual(['missing', 'unknown']);
    expect(report.needsReview[0].unresolvedImages).toBe(1);
  } finally { await rm(root, { recursive: true, force: true }); }
});
