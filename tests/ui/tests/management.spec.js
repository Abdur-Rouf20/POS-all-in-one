import { test, expect } from '../fixtures/auth.js';
import { uniqueName } from '../pages/TestWorkflows.js';

test('owner can create and edit a branch, then assign a salesman account', async ({ ownerPage }) => {
  const branchName = uniqueName('UI branch');
  const branchCode = `UI${Date.now().toString().slice(-7)}`;
  const updatedBranchName = `${branchName} edited`;

  await ownerPage.goto('/branches');
  await ownerPage.getByLabel('Branch name').fill(branchName);
  await ownerPage.getByLabel('Branch code').fill(branchCode);
  await ownerPage.getByLabel('Phone', { exact: true }).fill('01312345678');
  await ownerPage.getByRole('button', { name: 'Create branch' }).click();
  await expect(ownerPage.getByRole('status')).toContainText('Branch created successfully');

  let branchRow = ownerPage.getByRole('row').filter({ hasText: branchName });
  await expect(branchRow).toBeVisible();
  await branchRow.getByRole('button', { name: `Edit: ${branchName}` }).click();
  await ownerPage.getByLabel('Branch name').fill(updatedBranchName);
  await ownerPage.getByRole('button', { name: 'Update branch' }).click();
  await expect(ownerPage.getByRole('status')).toContainText('Branch updated successfully');
  branchRow = ownerPage.getByRole('row').filter({ hasText: updatedBranchName });
  await expect(branchRow).toBeVisible();

  await branchRow.getByRole('button', { name: `Edit: ${updatedBranchName}` }).click();
  await ownerPage.getByLabel('Active branch').uncheck();
  await ownerPage.getByRole('button', { name: 'Update branch' }).click();
  await expect(ownerPage.getByRole('row').filter({ hasText: updatedBranchName })).toContainText('Inactive');
  await ownerPage.getByRole('row').filter({ hasText: updatedBranchName })
    .getByRole('button', { name: `Edit: ${updatedBranchName}` }).click();
  await ownerPage.getByLabel('Active branch').check();
  await ownerPage.getByRole('button', { name: 'Update branch' }).click();
  await expect(ownerPage.getByRole('row').filter({ hasText: updatedBranchName })).toContainText('Active');

  const salesmanName = uniqueName('UI salesman');
  const salesmanEmail = `ui-${Date.now()}@example.invalid`;
  await ownerPage.goto('/users');
  await ownerPage.getByLabel('Full name').fill(salesmanName);
  await ownerPage.getByLabel('Email').fill(salesmanEmail);
  await ownerPage.getByLabel('Password').fill(`UiPass-${Date.now()}!`);
  await ownerPage.getByLabel('Assigned branch').selectOption({ label: `${updatedBranchName} (${branchCode})` });
  await ownerPage.getByRole('button', { name: 'Create salesman' }).click();
  await expect(ownerPage.getByRole('status')).toContainText('Salesman account created successfully');
  await expect(ownerPage.getByRole('row').filter({ hasText: salesmanEmail })).toContainText(updatedBranchName);
});
