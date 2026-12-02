import { test, expect } from '@playwright/test';

for (const route of ['', 'about/', 'projects/', 'projects/sample-project/', 'experience/', 'experience/sample-activity/', 'notes/', 'notes/sample-note/', 'writeups/', 'writeups/sample-writeup/', 'archive/', 'search/', 'protected/sample-protected/']) {
  test(`${route || 'home'} fits the viewport`, async ({ page }, testInfo) => {
    if (testInfo.project.name === 'mobile') await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(route || './');
    await expect(page.locator('main h1')).toBeVisible();
    expect(await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: innerWidth }))).toEqual(await page.evaluate(() => ({ width: innerWidth, viewport: innerWidth })));
  });
}

test('keyboard users can skip navigation and operate the image dialog', async ({ page }) => {
  await page.goto('notes/sample-note/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  const image = page.getByRole('button', { name: 'Test image' });
  await image.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Expanded image' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Expanded image' })).toBeHidden();
  await expect(image).toBeFocused();
});

test('dates remain readable in dark mode', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.goto('notes/');
  const colors = await page.locator('.entry time').first().evaluate(el => ({ text: getComputedStyle(el).color, background: getComputedStyle(document.documentElement).backgroundColor }));
  const luminance = (color: string) => {
    const rgb = color.match(/\d+/g)!.slice(0, 3).map(Number).map(v => { const n = v / 255; return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const a = luminance(colors.text), b = luminance(colors.background);
  expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5);
});
