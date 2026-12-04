import { test, expect } from '@playwright/test';

test('Experience presents a timeline without search or filters', async ({ page }) => {
  await page.goto('experience/');
  await expect(page.getByRole('searchbox')).toHaveCount(0);
  await expect(page.locator('main select')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Sample Activity/ })).toBeVisible();
  const dates = await page.locator('#entry-list .entry').evaluateAll(items => items.map(item => (item as HTMLElement).dataset.date || ''));
  expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)));
});
