import { test, expect } from '@playwright/test';

const cases = [
  { section: 'projects', filters: { category: ['Web', 'Security'], type: ['Personal', 'Team'], status: ['Done', 'Active'] } },
  { section: 'notes', filters: { category: ['Web', 'Security'], subcategory: ['Frontend', 'Crypto'] } },
  { section: 'writeups', filters: { platform: ['CTF A', 'CTF B'], category: ['Web', 'Crypto'] } },
] as const;

for (const { section, filters } of cases) {
  test(`${section}: combined search, filters, visibility and sorting`, async ({ page }) => {
    await page.goto(`${section}/`);
    await page.evaluate(({ filters }) => {
      const list = document.querySelector('#entry-list')!;
      const template = list.querySelector<HTMLAnchorElement>('.entry[data-search]')!;
      list.replaceChildren();
      for (const [field, values] of Object.entries({ ...filters, tags: ['shared', 'other'], year: ['2024', '2025'] })) {
        const select = document.querySelector<HTMLSelectElement>(`[data-filter="${field}"]`)!;
        select.replaceChildren(new Option('All', ''));
        values.forEach((value: string, index: number) => {
          const option = new Option(value, value);
          if (field === 'subcategory') option.dataset.parents = JSON.stringify([Object.values(filters.category)[index]]);
          select.add(option);
        });
      }
      for (let i = 0; i < 3; i++) {
        const entry = template.cloneNode(true) as HTMLAnchorElement;
        const index = i === 1 ? 1 : 0;
        const fields: Record<string, string[]> = {};
        for (const [field, values] of Object.entries(filters)) fields[field] = [values[index]];
        fields.tags = [index ? 'other' : 'shared'];
        fields.visibility = [i === 2 ? 'protected' : 'public'];
        entry.dataset.fields = JSON.stringify(fields);
        entry.dataset.search = `${i === 1 ? 'beta' : 'alpha'} ${fields.tags[0]}`;
        entry.dataset.year = i === 0 ? '2024' : '2025';
        entry.dataset.date = i === 0 ? '2024-01-01' : i === 1 ? '2025-01-01' : '2025-06-01';
        entry.dataset.updated = i === 0 ? '2026-01-01' : entry.dataset.date;
        entry.dataset.featured = i === 0 ? '1' : '0';
        entry.dataset.order = String(i);
        entry.querySelector('strong')!.textContent = `Entry ${i}`;
        list.append(entry);
      }
    }, { filters });

    const search = page.getByRole('searchbox', { name: 'Search' });
    const visible = page.locator('#entry-list .entry:visible strong');
    await search.fill('  ALPHA  ');
    await page.locator('[data-filter="tags"]').selectOption('shared');
    for (const [field, values] of Object.entries(filters)) await page.locator(`[data-filter="${field}"]`).selectOption(values[0]);
    await expect(visible).toHaveText(section === 'projects' ? ['Entry 0', 'Entry 2'] : ['Entry 2', 'Entry 0']);
    await expect(page.getByRole('status')).toHaveText('2 results');
    await page.getByLabel('Year').selectOption('2025');
    await page.getByLabel('Visibility').selectOption('protected');
    await expect(visible).toHaveText(['Entry 2']);
    await expect(page.getByRole('status')).toHaveText('1 result');
    await page.getByLabel('Visibility').selectOption('public');
    await expect(page.getByRole('status')).toHaveText('No matching entries.');
    await page.getByLabel('Year').selectOption('');
    await page.getByLabel('Visibility').selectOption('');
    await page.getByLabel('Sort').selectOption('oldest');
    await expect(visible).toHaveText(['Entry 0', 'Entry 2']);
    await page.getByLabel('Sort').selectOption('newest');
    await expect(visible).toHaveText(section === 'projects' ? ['Entry 0', 'Entry 2'] : ['Entry 2', 'Entry 0']);
    await page.getByLabel('Sort').selectOption('updated');
    await expect(visible).toHaveText(['Entry 0', 'Entry 2']);
    if (section === 'notes') {
      await page.locator('[data-filter="category"]').selectOption('Security');
      await expect(page.locator('[data-filter="subcategory"]')).toHaveValue('');
      await expect(page.locator('[data-filter="subcategory"] option[value="Frontend"]')).toHaveAttribute('hidden', '');
      await expect(page.locator('[data-filter="subcategory"] option[value="Crypto"]')).not.toHaveAttribute('hidden');
    }
  });
}
