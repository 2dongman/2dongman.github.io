import { test, expect } from '@playwright/test';

test('Projects keeps search and sorting, with a labeled status badge', async ({ page }) => {
  await page.goto('projects/');
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Search', exact: true })).toHaveCount(0);
  await expect(page.locator('main select')).toHaveCount(1);
  await expect(page.getByLabel('Sort')).toBeVisible();
  const item = page.getByRole('link', { name: /Sample Project/ });
  const badge = item.locator('.project-status-badge');
  await expect(badge).toHaveText('Complete');
  await expect(badge).toHaveAttribute('data-project-status', 'Completed');
  await expect(badge).toBeVisible();
  await expect(badge).toHaveCSS('background-color', 'rgb(180, 230, 164)');
  await badge.evaluate(element => element.setAttribute('data-project-status', 'In Progress'));
  await expect(badge).toHaveCSS('background-color', 'rgb(249, 233, 155)');
  await badge.evaluate(element => element.setAttribute('data-project-status', 'Planned'));
  await expect(badge).toHaveCSS('background-color', 'rgb(212, 212, 216)');
  await page.getByRole('searchbox', { name: 'Search' }).fill('not-a-project');
  await expect(item).toBeHidden();
  await expect(page.getByRole('status')).toHaveText('No matching entries.');
  await page.getByRole('searchbox', { name: 'Search' }).fill('');
  await expect(item).toBeVisible();
});
