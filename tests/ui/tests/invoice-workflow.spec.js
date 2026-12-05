import { test, expect } from '../fixtures/auth.js';
import { createInvoice, createStockedProduct, fieldControl, selectProductByName, uniqueName, uniquePhone } from '../pages/TestWorkflows.js';

test('owner can create, revise, find and open an invoice', async ({ ownerPage }) => {
  const { productName } = await createStockedProduct(ownerPage, 8);
  const customerName = uniqueName('UI invoice customer');
  const customerPhone = uniquePhone();

  const customer = await createInvoice(ownerPage, productName, {
    customerName,
    customerPhone,
    quantity: 2,
    paidAmount: '10'
  });
  await ownerPage.getByRole('link', { name: customer.invoiceNumber, exact: true }).click();
  await expect(ownerPage.getByRole('heading', { name: 'Invoice details' })).toBeVisible();
  await expect(ownerPage.locator('.print-totals')).toContainText(/30\.00/);

  await ownerPage.evaluate(() => { window.__printCalls = 0; window.print = () => { window.__printCalls += 1; }; });
  await ownerPage.getByRole('button', { name: 'Print / PDF' }).click();
  await expect.poll(() => ownerPage.evaluate(() => window.__printCalls)).toBe(1);

  await ownerPage.getByRole('link', { name: 'Edit', exact: true }).click();
  await expect(ownerPage.getByLabel('Qty')).toHaveValue('2');
  await ownerPage.getByLabel('Reason for editing this invoice').fill('Correct invoice quantity');
  await ownerPage.getByLabel('Qty').fill('3');
  await expect(ownerPage.locator('.totals-panel')).toContainText(/60\.00/);
  await ownerPage.getByRole('button', { name: 'Update invoice' }).click();
  await ownerPage.waitForURL(/\/invoices\/[^/]+$/);
  await expect(ownerPage.getByText('Correct invoice quantity', { exact: true })).toBeVisible();
  await expect(ownerPage.locator('.print-grand')).toContainText(/60\.00/);

  await ownerPage.goto('/invoices');
  await ownerPage.getByPlaceholder('Search invoice, customer, phone').fill(customerPhone);
  const invoiceRow = ownerPage.getByRole('row').filter({ hasText: customerName });
  await expect(invoiceRow).toBeVisible();
  await invoiceRow.getByRole('link').first().click();
  await expect(ownerPage.getByRole('heading', { name: 'Invoice details' })).toBeVisible();
  await expect(ownerPage.getByRole('button', { name: 'Print' })).toBeVisible();
});

test('salesman can receive stock and create an invoice without owner cost controls', async ({ ownerPage, salesmanPage }) => {
  const categoryName = uniqueName('UI salesman category');
  const productName = uniqueName('UI salesman product');

  await ownerPage.goto('/categories');
  await ownerPage.getByRole('button', { name: /add category/i }).click();
  await fieldControl(ownerPage.locator('form').last(), 'Category name').fill(categoryName);
  await ownerPage.getByRole('button', { name: 'Save category' }).click();
  await ownerPage.goto('/products');
  await ownerPage.getByRole('button', { name: 'Add product' }).click();
  const productForm = ownerPage.locator('form').last();
  await fieldControl(productForm, 'Product name').fill(productName);
  await fieldControl(productForm, 'SKU / code').fill(`UI-${Date.now()}`);
  await fieldControl(productForm, 'Category').selectOption({ label: categoryName });
  await fieldControl(productForm, 'Default selling price').fill('15');
  await ownerPage.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(ownerPage.getByRole('row').filter({ hasText: productName })).toBeVisible();

  await salesmanPage.goto('/inventory');
  const stockForm = salesmanPage.locator('form').last();
  await expect(fieldControl(stockForm, 'Buying unit price')).toHaveCount(0);
  await selectProductByName(salesmanPage, productName);
  await fieldControl(stockForm, 'Quantity received').fill('4');
  await fieldControl(stockForm, 'Batch selling price').fill('15');
  await expect(salesmanPage.getByText(/Buying cost is hidden/i)).toBeVisible();
  await salesmanPage.getByRole('button', { name: 'Record stock receipt' }).click();
  await expect(salesmanPage.locator('.alert.success')).toContainText('Stock received successfully');

  const invoiceCustomer = await createInvoice(salesmanPage, productName, { paidAmount: '0' });
  await salesmanPage.getByRole('link', { name: invoiceCustomer.invoiceNumber, exact: true }).click();
  await expect(salesmanPage.getByRole('heading', { name: 'Invoice details' })).toBeVisible();
  await expect(salesmanPage.getByRole('link', { name: 'Edit', exact: true })).toHaveCount(0);
  await expect(salesmanPage.getByText(invoiceCustomer.customerName, { exact: true })).toBeVisible();
});
