import { test, expect } from '../fixtures/auth.js';
import { createInvoice, createStockedProduct, fieldControl } from '../pages/TestWorkflows.js';

test('owner can record a mixed money receipt and review the customer ledger', async ({ ownerPage }) => {
  const { productName } = await createStockedProduct(ownerPage, 5);
  const customer = await createInvoice(ownerPage, productName, { paidAmount: '0' });

  await ownerPage.goto('/money-receipts');
  await ownerPage.getByRole('button', { name: 'New money receipt' }).click();
  await ownerPage.getByPlaceholder('Search customer').fill(customer.customerPhone);
  const customerSuggestion = ownerPage.getByRole('button').filter({ hasText: customer.customerPhone });
  await expect(customerSuggestion).toBeVisible();
  await customerSuggestion.click();

  const receiptForm = ownerPage.locator('form').last();
  await fieldControl(receiptForm, 'Receipt amount').fill('10');
  await fieldControl(receiptForm, 'Payment method').selectOption('mixed');
  await fieldControl(receiptForm, 'Cash').fill('6');
  await fieldControl(receiptForm, 'Bangla QR').fill('4');
  await expect(receiptForm.getByText('Payment amounts match')).toBeVisible();
  await receiptForm.getByRole('button', { name: 'Create money receipt' }).click();
  await expect(ownerPage.locator('.alert.success')).toContainText('created successfully');

  const receiptRow = ownerPage.getByRole('row').filter({ hasText: customer.customerName });
  await expect(receiptRow).toContainText('Mixed payment');
  await receiptRow.getByRole('link').click();
  await expect(ownerPage.getByRole('heading', { name: 'Money receipt' })).toBeVisible();
  await expect(ownerPage.getByRole('article')).toContainText(customer.customerName);

  await ownerPage.goto('/customers');
  await ownerPage.getByPlaceholder('Search by name, phone or ID').fill(customer.customerPhone);
  const customerRow = ownerPage.getByRole('row').filter({ hasText: customer.customerPhone });
  await expect(customerRow).toBeVisible();
  await customerRow.getByRole('link', { name: 'Customer ledger' }).click();
  await expect(ownerPage.getByRole('heading', { name: customer.customerName })).toBeVisible();
  await expect(ownerPage.getByRole('heading', { name: 'Customer transaction history' })).toBeVisible();

  const queueButton = ownerPage.getByRole('button', { name: 'Queue account summary' });
  await expect(queueButton).toBeDisabled();
  await ownerPage.getByLabel('Customer consent').selectOption('opted_in');
  await expect(ownerPage.locator('.alert.success')).toContainText('Notification preference saved');
  await expect(queueButton).toBeEnabled();
  await ownerPage.getByLabel('Customer consent').selectOption('opted_out');
  await expect(queueButton).toBeDisabled();
});
