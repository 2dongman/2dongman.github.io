import { test, expect } from '@playwright/test';

test('downloads Mermaid only when an offscreen diagram approaches the viewport', async ({ page }) => {
  const jsRequests: string[] = [];
  page.on('request', request => { if (/mermaid\.core.*\.js/.test(request.url())) jsRequests.push(request.url()); });
  await page.route('**/notes/sample-note/', async route => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/(<pre[^>]*data-language="mermaid"[^>]*>)/, '<div style="height:3000px" aria-hidden="true"></div>$1');
    await route.fulfill({ response, body: html });
  });
  await page.goto('notes/sample-note/', { waitUntil: 'networkidle' });
  expect(jsRequests).toHaveLength(0);
  const diagram = page.locator('.prose pre[data-language="mermaid"]');
  await diagram.scrollIntoViewIfNeeded();
  await expect(diagram.locator('svg')).toBeVisible();
  expect(jsRequests.length).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Toggle color theme' }).click();
  await expect(diagram.locator('svg')).toBeVisible();
});

test('does not download Mermaid for posts without diagrams', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => { if (/mermaid\.core.*\.js/.test(request.url())) requests.push(request.url()); });
  await page.goto('projects/sample-project/', { waitUntil: 'networkidle' });
  expect(requests).toHaveLength(0);
});
