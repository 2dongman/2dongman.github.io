import { test, expect } from '@playwright/test';

test('About introduces the page and links to the public work', async ({ page }) => {
  await page.goto('about/');
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'About me' })).toBeVisible();
  await expect(page.getByText('Introduction coming soon.')).toBeVisible();
  await page.getByRole('link', { name: 'View Projects' }).click();
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
  await page.goBack();
  await page.getByRole('link', { name: 'View Experience' }).click();
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeVisible();
});
