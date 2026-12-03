import { test, expect } from '@playwright/test';

test('Experience filters announce the result count and recover from no matches', async ({ page }) => {
  await page.goto('experience/');
  const status = page.getByRole('status');
  await expect(status).toHaveText('1 result');
  const search = page.getByRole('searchbox', { name: 'Search' });
  await search.fill('not-a-real-activity');
  await expect(status).toHaveText('No matching entries.');
  await expect(page.getByRole('link', { name: /Sample Activity/ })).toBeHidden();
  await search.fill('Sample Activity');
  await expect(status).toHaveText('1 result');
  await page.getByLabel('Type').focus();
  await expect(page.getByLabel('Type')).toBeFocused();
});

test('Experience sorts year, month and day dates with deterministic ties', async ({ page }) => {
  await page.goto('experience/');
  await page.evaluate(() => {
    const list = document.querySelector('#entry-list')!;
    const template = list.querySelector<HTMLAnchorElement>('.entry[data-search]')!;
    template.remove();
    for (const [index, date] of ['2025-01-01', '2025-02', '2025', '2025-01', '2025-01-01'].entries()) {
      const entry = template.cloneNode(true) as HTMLAnchorElement;
      entry.dataset.date = date;
      entry.dataset.order = String(index);
      entry.dataset.search = 'synthetic';
      entry.querySelector('strong')!.textContent = `${date} #${index}`;
      list.append(entry);
    }
  });
  const titles = page.locator('#entry-list .entry strong');
  await page.getByLabel('Sort').selectOption('oldest');
  await expect(titles).toHaveText(['2025 #2', '2025-01 #3', '2025-01-01 #0', '2025-01-01 #4', '2025-02 #1']);
  await page.getByLabel('Sort').selectOption('newest');
  await expect(titles).toHaveText(['2025-02 #1', '2025-01-01 #0', '2025-01-01 #4', '2025-01 #3', '2025 #2']);
  await expect(page.getByRole('status')).toHaveText('5 results');
});
