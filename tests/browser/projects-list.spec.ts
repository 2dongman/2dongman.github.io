import { test, expect } from '@playwright/test';

test('Projects keeps search and sorting, with a visible status marker', async ({ page }) => {
  await page.goto('projects/');
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Search', exact: true })).toHaveCount(0);
  await expect(page.locator('main select')).toHaveCount(1);
  await expect(page.getByLabel('Sort')).toBeVisible();
  const item = page.getByRole('link', { name: /Sample Project/ });
  await expect(item).toContainText('Completed');
  const dot = item.locator('.project-status-dot');
  await expect(dot).toHaveAttribute('data-project-status', 'Completed');
  await expect(dot).toBeVisible();
  await expect(dot).toHaveCSS('background-color', 'rgb(163, 230, 53)');
  await dot.evaluate(element => element.setAttribute('data-project-status', 'In Progress'));
  await expect(dot).toHaveCSS('background-color', 'rgb(250, 204, 21)');
  await dot.evaluate(element => element.setAttribute('data-project-status', 'Planned'));
  await expect(dot).toHaveCSS('background-color', 'rgb(161, 161, 170)');
  await page.getByRole('searchbox', { name: 'Search' }).fill('not-a-project');
  await expect(item).toBeHidden();
  await expect(page.getByRole('status')).toHaveText('No matching entries.');
  await page.getByRole('searchbox', { name: 'Search' }).fill('');
  await expect(item).toBeVisible();
});
