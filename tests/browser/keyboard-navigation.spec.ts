import { test, expect } from '@playwright/test';

test('skip link moves keyboard focus to main content', async ({ page }) => {
  await page.goto('experience/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('searchbox', { name: 'Search' })).toBeFocused();
});

test('keyboard can search, reach filters and activate a result', async ({ page }) => {
  await page.goto('experience/');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Sample Activity');
  await expect(page.getByRole('status')).toHaveText('1 result');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Type')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Tag')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Year')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Sort')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /Sample Activity/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/experience\/sample-activity\/$/);
});

test('keyboard can use the global search', async ({ page }) => {
  await page.goto('search/');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('searchbox', { name: 'Search public content' })).toBeFocused();
  await page.keyboard.type('Sample Note');
  await expect(page.getByRole('status')).toHaveText('1 results');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /Sample Note/ })).toBeFocused();
});
