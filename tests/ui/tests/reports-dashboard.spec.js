import { test, expect } from '../fixtures/auth.js';

test('owner can filter dashboard analytics and export its data', async ({ ownerPage }) => {
  await ownerPage.goto('/');
  await expect(ownerPage.getByLabel('Period')).toBeVisible();
  const dashboardMetrics = ownerPage.locator('.stats-grid .stat-label');
  await expect(dashboardMetrics.filter({ hasText: 'Gross profit' })).toBeVisible();
  await expect(dashboardMetrics.filter({ hasText: 'Net profit' })).toBeVisible();

  await ownerPage.getByLabel('Period').selectOption('today');
  await expect(ownerPage.getByLabel('From')).toHaveValue(new Date().toISOString().slice(0, 10));
  await expect(ownerPage.getByLabel('To')).toHaveValue(new Date().toISOString().slice(0, 10));
  await ownerPage.getByLabel('Period').selectOption('custom');
  await ownerPage.getByLabel('From').fill('2025-01-01');
  await ownerPage.getByLabel('To').fill('2025-01-31');
  await expect(ownerPage.getByText(/2025-01-01\s+to\s+2025-01-31/i)).toBeVisible();

  await ownerPage.evaluate(() => { window.__printCalls = 0; window.print = () => { window.__printCalls += 1; }; });
  await ownerPage.getByRole('button', { name: 'Print / PDF' }).click();
  await expect.poll(() => ownerPage.evaluate(() => window.__printCalls)).toBe(1);

  const downloadPromise = ownerPage.waitForEvent('download');
  await ownerPage.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('pos-dashboard-2025-01-01-to-2025-01-31.csv');
});

test('owner can switch report types, branch scope and export a report', async ({ ownerPage }) => {
  await ownerPage.goto('/reports');
  await expect(ownerPage.getByRole('heading', { name: 'Sales report' })).toBeVisible();

  const reportTypes = [
    ['returns', 'Sales returns'],
    ['receipts', 'Money receipts'],
    ['expenses', 'Expenses'],
    ['inventory', 'Inventory']
  ];
  for (const [value, heading] of reportTypes) {
    await ownerPage.getByLabel('Report type').selectOption(value);
    await expect(ownerPage.locator('.report-table-panel h2')).toContainText(heading);
  }

  const allBranches = ownerPage.getByLabel('All branches');
  await allBranches.check();
  await expect(allBranches).toBeChecked();
  await expect(ownerPage.getByText('All branches', { exact: true }).last()).toBeVisible();

  await ownerPage.getByLabel('Report type').selectOption('sales');
  await expect(ownerPage.getByRole('button', { name: 'Export CSV' })).toBeEnabled();
  await ownerPage.evaluate(() => { window.__printCalls = 0; window.print = () => { window.__printCalls += 1; }; });
  await ownerPage.getByRole('button', { name: 'Print report' }).click();
  await expect.poll(() => ownerPage.evaluate(() => window.__printCalls)).toBe(1);

  const downloadPromise = ownerPage.waitForEvent('download');
  await ownerPage.getByRole('button', { name: 'Export CSV' }).click();
  expect((await downloadPromise).suggestedFilename()).toMatch(/^pos-sales-report-.*\.csv$/);
});
