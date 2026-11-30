const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('dashboard and inventory CRUD work', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  await page.getByRole('button', { name: /Inventory/ }).click();
  await page.getByRole('button', { name: /Add item/ }).last().click();
  await page.locator('#item-name').fill('Playwright Test Vodka');
  await page.locator('#item-unit').selectOption('ml');
  await page.locator('#item-qty').fill('1000');
  await page.locator('#item-min').fill('100');
  await page.locator('#item-cost').fill('0.02');
  await page.getByRole('button', { name: 'Save item' }).click();
  await expect(page.getByText('Playwright Test Vodka')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: /Inventory/ }).click();
  await expect(page.getByText('Playwright Test Vodka')).toBeVisible();
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Delete' }).last().click();
  await expect(page.getByText('Playwright Test Vodka')).toHaveCount(0);
});

test('recipe costing calculates using inventory unit costs', async ({ page }) => {
  await page.getByRole('button', { name: /Inventory/ }).click();
  await page.getByRole('button', { name: /Add item/ }).last().click();
  await page.locator('#item-name').fill('Test Spirit');
  await page.locator('#item-unit').selectOption('ml');
  await page.locator('#item-qty').fill('1000');
  await page.locator('#item-min').fill('100');
  await page.locator('#item-cost').fill('20');
  await page.getByRole('button', { name: 'Save item' }).click();

  await page.getByRole('button', { name: /Recipes & costs/ }).click();
  await page.getByRole('button', { name: /Add recipe/ }).click();
  await page.locator('#recipe-name').fill('Test Highball');
  await page.locator('#recipe-price').fill('10');
  const ingredient = page.locator('.ingredient-row').first();
  await ingredient.locator('select').selectOption({ label: 'Test Spirit' });
  await ingredient.locator('input').fill('50');
  await page.getByRole('button', { name: 'Save recipe' }).click();
  const card = page.locator('.card').filter({ hasText: 'Test Highball' });
  await expect(card).toContainText('€1.00');
  await expect(card).toContainText('10.0%');
  await expect(card).toContainText('€9.00');
});

test('full JSON backup can be exported and restored', async ({ page }) => {
  await page.getByRole('button', { name: /Inventory/ }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export backup' }).click()
  ]);
  const path = await download.path();
  const fs = require('node:fs');
  const backup = JSON.parse(fs.readFileSync(path, 'utf8'));
  expect(backup.format).toBe('openbarops-backup');
  expect(Array.isArray(backup.data.inventory)).toBeTruthy();
  await page.evaluate(() => localStorage.clear());
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#backup-file').setInputFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup))
  });
  await expect(page.getByText('Backup restored successfully')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  await expect(page.locator('#view')).toContainText('Inventory items');
});
