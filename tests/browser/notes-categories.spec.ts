import { test, expect } from '@playwright/test';

test('Notes shows matching subcategories and filters entries', async ({ page }) => {
  await page.goto('notes/');
  const category = page.getByLabel('Category', { exact: true });
  const subcategory = page.getByLabel('Subcategory');
  await expect(subcategory).toBeHidden();
  await page.evaluate(() => {
    const list = document.querySelector('#entry-list')!;
    const template = list.querySelector<HTMLAnchorElement>('.entry')!;
    list.replaceChildren();
    for (const [name, cat, sub] of [['Linux', 'RedRaccoon', 'Linux Lab'], ['Fuzzing', 'Knights Frontier', 'Fuzzing-101']]) {
      const item = template.cloneNode(true) as HTMLAnchorElement;
      item.dataset.fields = JSON.stringify({category: [cat], subcategory: [sub]});
      item.dataset.search = name.toLowerCase();
      item.querySelector('strong')!.textContent = name;
      list.append(item);
    }
  });
  await category.selectOption('RedRaccoon');
  await expect(subcategory).toBeVisible();
  await expect(subcategory.locator('option[value="Linux Lab"]')).not.toHaveAttribute('hidden');
  await expect(subcategory.locator('option[value="Fuzzing-101"]')).toHaveAttribute('hidden', '');
  await subcategory.selectOption('Linux Lab');
  await expect(page.locator('#entry-list .entry:visible strong')).toHaveText(['Linux']);
  await category.selectOption('Knights Frontier');
  await expect(subcategory).toHaveValue('');
  await subcategory.selectOption('Fuzzing-101');
  await expect(page.locator('#entry-list .entry:visible strong')).toHaveText(['Fuzzing']);
  await category.selectOption('');
  await expect(subcategory).toBeHidden();
  await expect(subcategory).toHaveValue('');
});
