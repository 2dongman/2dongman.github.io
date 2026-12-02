import { test, expect } from '@playwright/test';

test('public listing, protected filter and public search work', async ({ page }) => {
  await page.goto('notes/');
  await expect(page.getByRole('link', { name: /Sample Note/ })).toBeVisible();
  await page.getByLabel('Visibility').selectOption('protected');
  await expect(page.getByRole('link', { name: /Protected sample/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Sample Note/ })).toBeHidden();
  await page.goto('search/');
  await page.getByRole('searchbox').fill('PROTECTED_SAMPLE_8164');
  await expect(page.getByRole('status')).toHaveText('0 results');
  await page.getByRole('searchbox').fill('Sample Note');
  await expect(page.getByRole('link', { name: /Sample Note/ })).toBeVisible();
});

test('sample protected content locks after navigation and refresh', async ({ page }) => {
  await page.goto('protected/sample-protected/');
  await page.getByLabel('Password').fill('incorrect-password');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByRole('status')).toContainText('Unable to unlock');
  await page.getByLabel('Password').fill('example-test-only-2025');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByText(/PROTECTED_SAMPLE_8164/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Example attachment' })).toHaveAttribute('href', /^blob:/);
  await page.reload();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.getByText(/PROTECTED_SAMPLE_8164/)).toHaveCount(0);
});

test('navigation, theme and narrow layout', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Toggle color theme' }).click();
  const theme = await page.locator('html').getAttribute('data-theme');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme!);
  await page.getByRole('link', { name: 'Projects', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
