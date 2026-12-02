import { describe, it, expect } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import prune from '../scripts/remark-project-sections.mjs';

describe('public content boundaries', () => {
  it('removes empty project sections and preserves sections with content', () => {
    const text = value => ({ type: 'text', value });
    const heading = value => ({ type: 'heading', depth: 2, children: [text(value)] });
    const tree = { children: [heading('Filled'), { type: 'paragraph', children: [text('body')] }, heading('Empty')] };
    prune()(tree, { path: '/src/content/projects/example.md' });
    expect(tree.children).toHaveLength(2);
    expect(tree.children[0].children[0].value).toBe('Filled');
  });
  it('rejects unapproved files in public protected directory', async () => {
    const tmp = await mkdtemp(path.join(tmpdir(), 'archive-allowlist-'));
    try {
      await mkdir(path.join(tmp, 'src', 'data'), { recursive: true });
      await mkdir(path.join(tmp, 'public', 'protected'), { recursive: true });
      await writeFile(path.join(tmp, 'src', 'data', 'protected.json'), '[]');
      await writeFile(path.join(tmp, 'public', 'protected', 'unapproved.json'), '{}');
      const script = fileURLToPath(new URL('../scripts/check-protected-allowlist.mjs', import.meta.url));
      expect(() => execFileSync(process.execPath, [script], { cwd: tmp, stdio: 'pipe' })).toThrow();
    } finally {
      if (path.dirname(path.resolve(tmp)) !== path.resolve(tmpdir()) || !path.basename(tmp).startsWith('archive-allowlist-')) throw new Error('Unexpected test cleanup path.');
      await rm(tmp, { recursive: true, force: true });
    }
  });
});
