import { expect } from '@playwright/test';
import { randomInt, randomUUID } from 'node:crypto';

const testRunId = randomUUID().replaceAll('-', '').slice(0, 12);

function suffix() {
  const recordId = randomUUID().replaceAll('-', '').slice(0, 12);
  return `${testRunId}-${recordId}`;
}

export function uniqueName(prefix) {
  return `${prefix} ${suffix()}`;
}

export function uniquePhone() {
  const operatorDigit = randomInt(3, 10);
  const subscriberNumber = randomInt(10000000, 100000000);
  return `01${operatorDigit}${subscriberNumber}`;
}

export function fieldControl(container, label) {
  return container.locator('.field')
    .filter({ hasText: label })
    .locator('input, select, textarea')
    .first();
}

export async function selectProductByName(page, productName) {
  const productSelect = fieldControl(page.locator('form').last(), 'Existing product');
  const productOption = productSelect.locator('option').filter({ hasText: productName }).first();
  await expect(productOption).toHaveCount(1, { timeout: 15_000 });
  const productId = await productOption.getAttribute('value');
  expect(productId, `No selectable inventory option found for "${productName}".`).toBeTruthy();
  await productSelect.selectOption(productId);
}

export async function createStockedProduct(page, quantity = 8) {
  const categoryName = uniqueName('UI category');
  const productName = uniqueName('UI product');
  const sku = `UI-${suffix()}`;

  await page.goto('/categories');
  await page.getByRole('button', { name: /add category/i }).click();
  let form = page.locator('form').last();
  await fieldControl(form, 'Category name').fill(categoryName);
  await page.getByRole('button', { name: 'Save category' }).click();
  await expect(page.getByRole('row').filter({ hasText: categoryName })).toBeVisible();

  await page.goto('/products');
  await page.getByRole('button', { name: 'Add product' }).click();
  form = page.locator('form').last();
  await fieldControl(form, 'Product name').fill(productName);
  await fieldControl(form, 'SKU / code').fill(sku);
  await fieldControl(form, 'Category').selectOption({ label: categoryName });
  await fieldControl(form, 'Default selling price').fill('20');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('row').filter({ hasText: productName })).toBeVisible();

  await page.goto('/inventory');
  await selectProductByName(page, productName);
  form = page.locator('form').last();
  await fieldControl(form, 'Quantity received').fill(String(quantity));
  await fieldControl(form, 'Batch selling price').fill('20');
  await fieldControl(form, 'Buying unit price').fill('10');
  await page.getByRole('button', { name: 'Record stock receipt' }).click();
  await expect(page.locator('.alert.success')).toContainText('Stock received successfully');

  return { categoryName, productName, sku, quantity, unitPrice: 20 };
}

export async function createInvoice(page, productName, options = {}) {
  const customerName = options.customerName || uniqueName('UI customer');
  const customerPhone = options.customerPhone || uniquePhone();
  const quantity = options.quantity || 1;
  const paidAmount = options.paidAmount ?? '0';

  await page.goto('/invoices/new');
  await page.getByLabel('Customer phone').fill(customerPhone);
  await page.getByLabel('Customer name').fill(customerName);

  const productPicker = page.getByRole('combobox', {
    name: 'Search products by name, SKU or barcode'
  });
  await productPicker.fill(productName);
  await page.getByRole('option', { name: new RegExp(productName) }).click();
  await expect(productPicker).toHaveValue(new RegExp(productName));

  await page.getByLabel('Qty').fill(String(quantity));
  await page.getByLabel('Unit price').fill(String(options.unitPrice || 20));
  await page.getByLabel('VAT (%)').fill('0');
  await page.getByLabel('Amount paid now').fill(String(paidAmount));
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Invoice details', exact: true, level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'View customer account' }).click();
  await page.waitForURL(/\/customers\/[^/]+$/);
  await expect(page.getByRole('heading', { name: customerName, exact: true })).toBeVisible();

  const customerHistory = page.locator('section.panel')
    .filter({ has: page.getByRole('heading', { name: 'Customer transaction history' }) });
  const invoiceLink = customerHistory.getByRole('link');
  await expect(invoiceLink).toBeVisible();
  const invoiceNumber = (await invoiceLink.innerText()).trim();

  return { customerName, customerPhone, invoiceNumber };
}
