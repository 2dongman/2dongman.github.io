import { test, expect } from '@playwright/test';

test('manual lock clears the body and revokes attachment URLs', async ({ page }) => {
  await page.goto('protected/sample-protected/');
  await page.getByLabel('Password').fill('example-test-only-2025');
  await page.getByRole('button', { name: 'Unlock' }).click();
  const attachment = page.getByRole('link', { name: 'Example attachment' });
  await expect(attachment).toBeVisible();
  const url = await attachment.getAttribute('href');
  expect(await page.evaluate(async u => (await fetch(u!)).ok, url)).toBe(true);
  await page.getByRole('button', { name: 'Lock', exact: true }).click();
  await expect(page.locator('#protected-body')).toBeEmpty();
  await expect(page.getByLabel('Password')).toHaveValue('');
  expect(await page.evaluate(async u => { try { await fetch(u!); return true; } catch { return false; } }, url)).toBe(false);
});

test('altered encrypted data is rejected without displaying plaintext', async ({ page }) => {
  await page.route('**/protected/sample-protected.json', async route => {
    const response = await route.fetch();
    const data = await response.json();
    data.ciphertext = (data.ciphertext[0] === 'A' ? 'B' : 'A') + data.ciphertext.slice(1);
    await route.fulfill({ response, json: data });
  });
  await page.goto('protected/sample-protected/');
  await page.getByLabel('Password').fill('example-test-only-2025');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByRole('status')).toContainText('Unable to unlock');
  await expect(page.locator('#protected-body')).toBeEmpty();
});

test('an older failed unlock cannot lock a newer successful unlock', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let firstRequest!: () => void;
  const firstStarted = new Promise<void>(resolve => { firstRequest = resolve; });
  let requests = 0;
  await page.route('**/protected/sample-protected.json', async route => {
    if (++requests === 1) { firstRequest(); await gate; await route.fulfill({ status: 500, body: '' }); }
    else await route.continue();
  });
  await page.goto('protected/sample-protected/');
  await page.getByLabel('Password').fill('incorrect-password');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await firstStarted;
  await page.getByLabel('Password').fill('example-test-only-2025');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByText(/PROTECTED_SAMPLE_8164/)).toBeVisible();
  release();
  await expect.poll(() => requests).toBe(2);
  await page.waitForTimeout(300);
  await expect(page.getByText(/PROTECTED_SAMPLE_8164/)).toBeVisible();
});
