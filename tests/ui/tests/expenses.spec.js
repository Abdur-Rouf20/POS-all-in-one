import { test, expect } from '../fixtures/auth.js';
import { fieldControl, uniqueName } from '../pages/TestWorkflows.js';

test('owner can record, filter, edit and delete a mixed-payment expense', async ({ ownerPage }) => {
  const note = uniqueName('UI expense');
  const editedNote = `${note} edited`;

  await ownerPage.goto('/expenses');
  await ownerPage.getByRole('button', { name: 'New expense' }).click();
  const expenseForm = ownerPage.locator('form').last();
  await fieldControl(expenseForm, 'Category').selectOption('Utilities');
  await fieldControl(expenseForm, 'Expense amount').fill('20');
  await fieldControl(expenseForm, 'Payment method').selectOption('mixed');
  await fieldControl(expenseForm, 'Cash amount').fill('12');
  await fieldControl(expenseForm, 'QR amount').fill('8');
  await fieldControl(expenseForm, 'Description / note').fill(note);
  await expenseForm.getByRole('button', { name: 'Record expense' }).click();
  await expect(ownerPage.locator('.alert.success')).toContainText('recorded');

  let expenseRow = ownerPage.getByRole('row').filter({ hasText: note });
  await expect(expenseRow).toContainText('Utilities');
  await expect(expenseRow).toContainText('Mixed payment');
  await fieldControl(ownerPage.locator('.expense-filters'), 'Category').selectOption('Utilities');
  await expect(ownerPage.getByRole('row').filter({ hasText: note })).toBeVisible();
  await ownerPage.getByRole('button', { name: 'Clear filters' }).click();

  expenseRow = ownerPage.getByRole('row').filter({ hasText: note });
  await expenseRow.getByRole('button', { name: 'Edit' }).click();
  const editForm = ownerPage.locator('form').last();
  await fieldControl(editForm, 'Description / note').fill(editedNote);
  await editForm.getByRole('button', { name: 'Save changes' }).click();
  await expect(ownerPage.locator('.alert.success')).toContainText('updated');

  expenseRow = ownerPage.getByRole('row').filter({ hasText: editedNote });
  await expect(expenseRow).toBeVisible();
  ownerPage.once('dialog', dialog => dialog.accept());
  await expenseRow.getByRole('button', { name: 'Delete' }).click();
  await expect(ownerPage.locator('.alert.success')).toContainText('deleted');
  await expect(ownerPage.getByRole('row').filter({ hasText: editedNote })).toHaveCount(0);
});
