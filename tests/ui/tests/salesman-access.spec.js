import { test, expect } from '../fixtures/auth.js';

test('salesman sees assigned branch and only permitted navigation', async ({ salesmanPage }) => {
  await expect(salesmanPage.getByText('Assigned branch', { exact: true })).toBeVisible();

  for (const name of ['Product Categories', 'Branch Management', 'Expense Tracker', 'User Management']) {
    await expect(salesmanPage.getByRole('link', { name, exact: true })).toHaveCount(0);
  }

  for (const name of ['Dashboard', 'Reports', 'Products', 'Inventory', 'Money Receipts', 'Sales Returns', 'Customers', 'Invoices', 'Settings']) {
    await expect(salesmanPage.getByRole('link', { name, exact: true })).toBeVisible();
  }

  for (const path of ['/categories', '/branches', '/expenses', '/users']) {
    await salesmanPage.goto(path);
    await expect(salesmanPage.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  }

  await salesmanPage.goto('/reports');
  await expect(salesmanPage.locator('#report-type option[value="expenses"]')).toHaveCount(0);
  await expect(salesmanPage.getByLabel('All branches')).toHaveCount(0);
  await expect(salesmanPage.getByText('Known gross profit', { exact: true })).toHaveCount(0);

  await salesmanPage.goto('/');
  await expect(salesmanPage.getByText('Gross profit', { exact: true })).toHaveCount(0);
  await expect(salesmanPage.getByText('Net profit', { exact: true })).toHaveCount(0);
});
