import { test, expect } from '../fixtures/auth.js';
import { createInvoice, createStockedProduct, fieldControl, uniqueName, uniquePhone } from '../pages/TestWorkflows.js';

test('owner can process due adjustments and mixed cash refunds for a partial return', async ({ ownerPage }) => {
  const { productName } = await createStockedProduct(ownerPage, 6);
  const customer = await createInvoice(ownerPage, productName, {
    customerName: uniqueName('UI return customer'),
    customerPhone: uniquePhone(),
    quantity: 2,
    paidAmount: '0'
  });

  await ownerPage.goto('/returns');
  await ownerPage.getByPlaceholder('Search invoice number, customer or phone').fill(customer.customerPhone);
  const returnForm = ownerPage.locator('.form-panel form');
  const invoiceSelect = returnForm.locator('select').first();
  const invoiceOption = invoiceSelect.locator('option').filter({ hasText: customer.customerName }).first();
  await expect(invoiceOption).toHaveCount(1);
  await invoiceSelect.selectOption(await invoiceOption.getAttribute('value'));

  const productRow = ownerPage.getByRole('row').filter({ hasText: productName });
  const returnInputs = productRow.locator('input[type="number"]');
  await returnInputs.nth(0).fill('1');
  await returnInputs.nth(1).fill('20');
  await ownerPage.getByRole('button', { name: 'Confirm sales return' }).click();
  const returnSuccess = ownerPage.locator('.alert.success').filter({ hasText: 'created successfully' });
  await expect(returnSuccess).toContainText('created successfully');

  await expect(productRow.locator('input[type="number"]').first()).toHaveAttribute('max', '1');
  await productRow.locator('input[type="number"]').nth(0).fill('1');
  await productRow.locator('input[type="number"]').nth(1).fill('20');
  await fieldControl(returnForm, 'Return settlement').selectOption('cash_refund');
  await fieldControl(returnForm, 'Refund method').selectOption('mixed');
  await fieldControl(returnForm, 'Cash amount').fill('10');
  await fieldControl(returnForm, 'QR amount').fill('10');
  await expect(ownerPage.getByText('Refund method amounts match the return total.')).toBeVisible();
  await ownerPage.getByRole('button', { name: 'Confirm sales return' }).click();
  await expect(returnSuccess).toContainText('created successfully');
  await expect(ownerPage.getByRole('row').filter({ hasText: customer.customerName })).toHaveCount(2);
});
