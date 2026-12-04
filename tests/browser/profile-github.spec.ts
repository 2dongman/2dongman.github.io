import { test, expect } from '@playwright/test';

test('GitHub profile is linked from home and About', async ({ page }) => {
  await page.goto('./');
  const github = page.locator('main').getByRole('link', { name: 'GitHub', exact: true });
  await expect(github).toBeVisible();
  await expect(github).toHaveAttribute('href', 'https://github.com/2dongman');
  await expect(github).toHaveAttribute('rel', /noopener/);
  await page.goto('about/');
  await expect(page.locator('main').getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute('href', 'https://github.com/2dongman');
});
