import { test, expect } from '../fixtures/auth.js';
import { createStockedProduct, fieldControl, uniqueName } from '../pages/TestWorkflows.js';

test('owner can manage categories and products through their active states', async ({ ownerPage }) => {
  const categoryName = uniqueName('UI category');
  const updatedCategoryName = `${categoryName} updated`;

  await ownerPage.goto('/categories');
  await ownerPage.getByRole('button', { name: /add category/i }).click();
  let form = ownerPage.locator('form').last();
  await fieldControl(form, 'Category name').fill(categoryName);
  await fieldControl(form, 'Description').fill('Created by Playwright');
  await ownerPage.getByRole('button', { name: 'Save category' }).click();

  let categoryRow = ownerPage.getByRole('row').filter({ hasText: categoryName });
  await expect(categoryRow).toBeVisible();
  await categoryRow.getByRole('button', { name: 'Edit' }).click();
  form = ownerPage.locator('form').last();
  await fieldControl(form, 'Category name').fill(updatedCategoryName);
  await ownerPage.getByRole('button', { name: 'Save category' }).click();
  categoryRow = ownerPage.getByRole('row').filter({ hasText: updatedCategoryName });
  await expect(categoryRow).toBeVisible();

  await categoryRow.getByRole('button', { name: 'Deactivate' }).click();
  categoryRow = ownerPage.getByRole('row').filter({ hasText: updatedCategoryName });
  await expect(categoryRow).toContainText('Inactive');
  await categoryRow.getByRole('button', { name: 'Activate' }).click();
  categoryRow = ownerPage.getByRole('row').filter({ hasText: updatedCategoryName });
  await expect(categoryRow).toContainText('Active');

  const productName = uniqueName('UI product');
  await ownerPage.goto('/products');
  await ownerPage.getByRole('button', { name: 'Add product' }).click();
  form = ownerPage.locator('form').last();
  await fieldControl(form, 'Product name').fill(productName);
  await fieldControl(form, 'SKU / code').fill(`UI-${Date.now()}`);
  await fieldControl(form, 'Category').selectOption({ label: updatedCategoryName });
  await fieldControl(form, 'Default selling price').fill('18.5');
  await ownerPage.getByRole('button', { name: 'Save', exact: true }).click();

  let productRow = ownerPage.getByRole('row').filter({ hasText: productName });
  await expect(productRow).toBeVisible();
  await productRow.getByRole('button', { name: 'Edit product' }).click();
  form = ownerPage.locator('form').last();
  await fieldControl(form, 'Product name').fill(`${productName} edited`);
  await ownerPage.getByRole('button', { name: 'Save', exact: true }).click();
  productRow = ownerPage.getByRole('row').filter({ hasText: `${productName} edited` });
  await expect(productRow).toBeVisible();

  ownerPage.once('dialog', dialog => dialog.accept());
  await productRow.getByRole('button', { name: 'Deactivate' }).click();
  productRow = ownerPage.getByRole('row').filter({ hasText: `${productName} edited` });
  await expect(productRow.getByRole('button', { name: 'Reactivate' })).toBeVisible();
  ownerPage.once('dialog', dialog => dialog.accept());
  await productRow.getByRole('button', { name: 'Reactivate' }).click();
  await expect(productRow.getByRole('button', { name: 'Deactivate' })).toBeVisible();
});

test('owner can receive stock and confirm its batch buying cost', async ({ ownerPage }) => {
  const { productName, quantity } = await createStockedProduct(ownerPage, 7);

  const inventoryRow = ownerPage.getByRole('row').filter({ hasText: productName }).first();
  await expect(inventoryRow).toContainText(String(quantity));
  await expect(ownerPage.getByRole('heading', { name: 'Batch register' })).toBeVisible();
  await expect(ownerPage.getByText(/10\.00/).first()).toBeVisible();
});
