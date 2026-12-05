import { test, expect } from '../fixtures/auth.js';
import { fieldControl } from '../pages/TestWorkflows.js';

test('owner can preview, save and restore store settings', async ({ ownerPage }) => {
  await ownerPage.goto('/settings');
  const settingsForm = ownerPage.locator('form').last();
  const businessName = fieldControl(settingsForm, 'Business name');
  await expect(businessName).toBeVisible();
  const originalName = await businessName.inputValue();
  const changedName = `${originalName} UI test`;

  await businessName.fill(changedName);
  await expect(ownerPage.locator('.settings-preview')).toContainText(changedName);
  await ownerPage.getByRole('button', { name: 'Save', exact: true }).first().click();
  await expect(ownerPage.locator('.alert.success')).toContainText('Saved successfully');
  await expect(businessName).toHaveValue(changedName);

  await businessName.fill(originalName);
  await ownerPage.getByRole('button', { name: 'Save', exact: true }).first().click();
  await expect(ownerPage.locator('.alert.success')).toContainText('Saved successfully');
  await expect(businessName).toHaveValue(originalName);

  await expect(ownerPage.locator('input[type="checkbox"]')).toHaveCount(3);
});
