import { test, expect } from '@playwright/test';

test('page metadata identifies the page and its canonical URL', async ({ page, baseURL }) => {
  await page.goto('./');
  await expect(page).toHaveTitle('Security & Engineering · 2dongman.');
  const homeCanonical = await page.locator('link[rel="canonical"]').getAttribute('href');
  expect(new URL(homeCanonical!).pathname).toBe(new URL(baseURL!).pathname);
  await page.goto('experience/sample-activity/');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Example activity for testing the timeline.');
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', 'Example activity for testing the timeline.');
  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
  expect(new URL(canonical!).pathname).toBe(`${new URL(baseURL!).pathname}experience/sample-activity/`);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical!);
  await page.goto('projects/');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Development, research, and engineering projects.');
});
