import { test, expect } from '../fixtures/auth.js';

test('owner sees owner-only navigation items', async ({ ownerPage }) => {
  for (const name of [
    'Dashboard',
    'Reports',
    'Products',
    'Inventory',
    'Product Categories',
    'Branch Management',
    'Expense Tracker',
    'User Management',
    'Money Receipts',
    'Sales Returns',
    'Customers',
    'Invoices',
    'Settings'
  ]) {
    await expect(ownerPage.getByRole('link', { name, exact: true })).toBeVisible();
  }
});

test('owner can open core read-only pages', async ({ ownerPage }) => {
  const pages = [
    { link: 'Dashboard', heading: /Welcome back/i, path: '/' },
    { link: 'Reports', heading: 'Reports', path: '/reports' },
    { link: 'Products', heading: /Product Setup/i, path: '/products' },
    { link: 'Inventory', heading: 'Branch inventory', path: '/inventory' },
    { link: 'Product Categories', heading: 'Product Categories', path: '/categories' },
    { link: 'Branch Management', heading: 'Branch management', path: '/branches' },
    { link: 'Expense Tracker', heading: 'Expense tracker', path: '/expenses' },
    { link: 'User Management', heading: 'User management', path: '/users' },
    { link: 'Money Receipts', heading: 'Money Receipts', path: '/money-receipts' },
    { link: 'Sales Returns', heading: 'Sales returns', path: '/returns' },
    { link: 'Customers', heading: 'Customers', path: '/customers' },
    { link: 'Invoices', heading: /Invoice history/i, path: '/invoices' },
    { link: 'Settings', heading: 'Store settings', path: '/settings' }
  ];

  for (const item of pages) {
    await ownerPage.getByRole('link', { name: item.link, exact: true }).click();
    await ownerPage.waitForURL(url => url.pathname === item.path);
    await expect(ownerPage.getByRole('heading', { name: item.heading }).first()).toBeVisible();
  }
});
