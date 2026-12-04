import { test, expect } from '@playwright/test';

test('Projects sort by date regardless of featured status', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Featured Projects' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Sample Project/ })).toBeVisible();
  await page.goto('projects/');
  await page.evaluate(() => {
    const list = document.querySelector('#entry-list')!;
    const template = list.querySelector<HTMLAnchorElement>('.entry[data-search]')!;
    list.replaceChildren();
    const items = [
      { name: 'Featured older', date: '2023-01-01', updated: '2023-01-01', featured: '1' },
      { name: 'Featured newer', date: '2024-01-01', updated: '2026-01-01', featured: '1' },
      { name: 'Ordinary newest', date: '2025-01-01T00:00:00.000Z', updated: '2025-01-01T00:00:00.000Z', featured: '0' },
      { name: 'Ordinary same date', date: '2025-01-01', updated: '2025-01-01', featured: '0' },
    ];
    items.forEach((item, index) => {
      const entry = template.cloneNode(true) as HTMLAnchorElement;
      entry.dataset.search = item.name.toLowerCase();
      entry.dataset.date = item.date; entry.dataset.updated = item.updated;
      entry.dataset.featured = item.featured; entry.dataset.order = String(index);
      entry.querySelector('strong')!.textContent = item.name;
      list.append(entry);
    });
  });
  const titles = page.locator('#entry-list .entry:visible strong');
  await page.getByLabel('Sort').selectOption('oldest');
  await expect(titles).toHaveText(['Featured older', 'Featured newer', 'Ordinary newest', 'Ordinary same date']);
  await page.getByLabel('Sort').selectOption('newest');
  await expect(titles).toHaveText(['Ordinary newest', 'Ordinary same date', 'Featured newer', 'Featured older']);
  await page.getByLabel('Sort').selectOption('updated');
  await expect(titles).toHaveText(['Featured newer', 'Ordinary newest', 'Ordinary same date', 'Featured older']);
  await page.getByRole('searchbox', { name: 'Search' }).fill('ordinary');
  await expect(titles).toHaveText(['Ordinary newest', 'Ordinary same date']);
  await expect(page.getByRole('status')).toHaveText('2 results');
});
