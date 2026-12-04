import { test, expect } from '@playwright/test';

for (const { section, field, label } of [
  { section: 'notes', field: 'category', label: 'Category' },
  { section: 'writeups', field: 'platform', label: 'Platform' },
]) {
  test(`${section}: search, filter and sorting work together`, async ({ page }) => {
    await page.goto(`${section}/`);
    await expect(page.locator('[data-filter]')).toHaveCount(section === 'notes' ? 2 : 1);
    await expect(page.getByLabel(label, { exact: true })).toBeVisible();
    await page.evaluate(({ field }) => {
      const list = document.querySelector('#entry-list')!;
      const template = list.querySelector<HTMLAnchorElement>('.entry[data-search]')!;
      list.replaceChildren();
      const select = document.querySelector<HTMLSelectElement>(`[data-filter="${field}"]`)!;
      select.replaceChildren(new Option('All', ''), new Option('First', 'First'), new Option('Second', 'Second'));
      for (let i = 0; i < 3; i++) {
        const entry = template.cloneNode(true) as HTMLAnchorElement;
        entry.dataset.fields = JSON.stringify({ [field]: [i === 1 ? 'Second' : 'First'] });
        entry.dataset.search = i === 1 ? 'beta' : 'alpha shared';
        entry.dataset.date = i === 0 ? '2024-01-01' : i === 1 ? '2025-01-01' : '2025-06-01';
        entry.dataset.updated = i === 0 ? '2026-01-01' : entry.dataset.date;
        entry.dataset.order = String(i);
        entry.querySelector('strong')!.textContent = `Entry ${i}`;
        list.append(entry);
      }
    }, { field });
    await page.getByRole('searchbox', { name: 'Search' }).fill('  ALPHA  ');
    await page.getByLabel(label, { exact: true }).selectOption('First');
    const visible = page.locator('#entry-list .entry:visible strong');
    await expect(visible).toHaveText(['Entry 2', 'Entry 0']);
    await expect(page.getByRole('status')).toHaveText('2 results');
    await page.getByLabel('Sort').selectOption('oldest');
    await expect(visible).toHaveText(['Entry 0', 'Entry 2']);
    await page.getByLabel('Sort').selectOption('updated');
    await expect(visible).toHaveText(['Entry 0', 'Entry 2']);
    await page.getByLabel(label, { exact: true }).selectOption('Second');
    await expect(page.getByRole('status')).toHaveText('No matching entries.');
  });
}
