import { test, expect } from '@playwright/test';

test('Archive groups by the selected date and rebuilds headings after filtering', async ({ page }) => {
  await page.goto('archive/');
  await page.evaluate(() => {
    const list = document.querySelector('#entry-list')!;
    const template = list.querySelector<HTMLAnchorElement>('.entry[data-search]')!;
    list.replaceChildren();
    const fixtures = [
      { title: 'Project Alpha', date: '2025-01-15', updated: '2026-02-01', category: 'Software', tags: ['shared'] },
      { title: 'Note Beta', date: '2024-12-20', updated: '2026-01-15', category: 'Security', tags: ['shared'] },
      { title: 'Writeup Gamma', date: '2025-01-01', updated: '2026-01-01', category: 'Security', tags: ['other'] },
    ];
    for (const [i, data] of fixtures.entries()) {
      const item = template.cloneNode(true) as HTMLAnchorElement;
      item.dataset.search = `${data.title} ${data.tags.join(' ')}`.toLowerCase();
      item.dataset.date = data.date; item.dataset.updated = data.updated; item.dataset.year = data.date.slice(0, 4); item.dataset.order = String(i);
      item.dataset.fields = JSON.stringify({ category: [data.category], tags: data.tags });
      item.querySelector('strong')!.textContent = data.title;
      list.append(item);
    }
    for (const [field, options] of Object.entries({category: ['Software', 'Security'], tags: ['shared', 'other'], year: ['2024', '2025']})) {
      const select = document.querySelector<HTMLSelectElement>(`[data-filter="${field}"]`)!;
      select.replaceChildren(new Option('All', ''));
      for (const value of options) select.add(new Option(value, value));
    }
  });
  const headings = page.locator('#entry-list .archive-heading');
  const visible = page.locator('#entry-list .entry:visible strong');
  await page.getByLabel('Sort').selectOption('updated');
  await expect(visible).toHaveText(['Project Alpha', 'Note Beta', 'Writeup Gamma']);
  await expect(headings).toHaveText(['Updated 2026 / 02', 'Updated 2026 / 01']);
  await page.locator('[data-filter="category"]').selectOption('Security');
  await expect(visible).toHaveText(['Note Beta', 'Writeup Gamma']);
  await expect(headings).toHaveText(['Updated 2026 / 01']);
  await page.locator('[data-filter="tags"]').selectOption('shared');
  await page.locator('[data-filter="year"]').selectOption('2024');
  await expect(visible).toHaveText(['Note Beta']);
  await expect(page.getByRole('status')).toHaveText('1 result');
  await page.locator('[data-filter="tags"]').selectOption('');
  await page.locator('[data-filter="year"]').selectOption('');
  await page.getByRole('searchbox', { name: 'Search' }).fill('no match');
  await expect(page.getByRole('status')).toHaveText('No matching entries.');
  await expect(headings).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Search' }).fill('');
  await page.locator('[data-filter="category"]').selectOption('');
  await page.getByLabel('Sort').selectOption('oldest');
  await expect(visible).toHaveText(['Note Beta', 'Writeup Gamma', 'Project Alpha']);
  await expect(headings).toHaveText(['2024 / 12', '2025 / 01']);
  await page.getByLabel('Sort').selectOption('newest');
  await expect(visible).toHaveText(['Project Alpha', 'Writeup Gamma', 'Note Beta']);
  await expect(headings).toHaveText(['2025 / 01', '2024 / 12']);
});
