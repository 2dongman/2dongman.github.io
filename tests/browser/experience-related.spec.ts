import { test, expect } from '@playwright/test';

test('experience displays its details and related content', async ({ page }) => {
  await page.goto('experience/sample-activity/');
  const info = page.getByRole('region', { name: 'Experience information' });
  await expect(info).toContainText('Sample organization');
  await expect(info).toContainText('Sample role');
  await expect(info).toContainText('Example activity for testing the timeline.');
  await expect(info).toContainText('Example achievement');
  await expect(info.getByRole('link', { name: 'Official link' })).toHaveAttribute('href', 'https://example.com/');
  await expect(page.getByRole('heading', { name: 'Related Projects' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sample Project' })).toHaveAttribute('href', /\/projects\/sample-project\/$/);
  await expect(page.getByRole('link', { name: 'Sample Note' })).toHaveAttribute('href', /\/notes\/sample-note\/$/);
});

test('project links to related experience and notes; unrelated pages omit empty sections', async ({ page }) => {
  await page.goto('projects/sample-project/');
  await expect(page.getByRole('heading', { name: 'Related Experience' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sample Activity' })).toHaveAttribute('href', /\/experience\/sample-activity\/$/);
  await expect(page.getByRole('link', { name: 'Sample Note' })).toHaveAttribute('href', /\/notes\/sample-note\/$/);
  await page.goto('notes/sample-note/');
  await expect(page.getByRole('heading', { name: /Related (Projects|Experience|Notes)/ })).toHaveCount(0);
});
