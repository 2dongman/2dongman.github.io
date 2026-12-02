import { test, expect } from '@playwright/test';

test('sample note renders math and diagram and opens its image', async ({ page }) => {
  await page.goto('notes/sample-note/');
  await expect(page.locator('.prose .katex').first()).toBeVisible();
  await expect(page.locator('.prose svg').first()).toBeVisible();
  await page.getByRole('button', { name: 'Test image' }).click();
  await expect(page.getByRole('dialog', { name: 'Expanded image' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Expanded image' })).toBeHidden();
});
