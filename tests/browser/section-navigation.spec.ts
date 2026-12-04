import { test, expect } from '@playwright/test';

test('navigation keeps each content section without an Archive page', async ({ page }) => {
  await page.goto('./');
  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(navigation.getByRole('link', { name: 'Archive', exact: true })).toHaveCount(0);
  for (const [name, title] of [['Projects', 'Projects'], ['Experience', 'Experience'], ['Notes', 'Notes'], ['Write-ups', 'Write-ups']]) {
    await navigation.getByRole('link', { name, exact: true }).click();
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  }
  expect((await page.goto('archive/'))?.status()).toBe(404);
});
