import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  ownerPage: async ({ page }, use) => {
    const email = process.env.POS_OWNER_EMAIL;
    const password = process.env.POS_OWNER_PASSWORD;

    if (!email || !password) {
      throw new Error(
        'Missing POS_OWNER_EMAIL or POS_OWNER_PASSWORD. Configure tests/ui/.env using .env.example.'
      );
    }

    await page.goto('/');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText(/Signed in as/i)).toBeVisible();
    await use(page);
  },
  salesmanPage: async ({ browser }, use) => {
    const email = process.env.POS_SALESMAN_EMAIL;
    const password = process.env.POS_SALESMAN_PASSWORD;

    if (!email || !password) {
      test.skip(true, 'Configure POS_SALESMAN_EMAIL and POS_SALESMAN_PASSWORD in tests/ui/.env.');
    }

    const context = await browser.newContext({
      baseURL: process.env.BASE_URL || 'http://localhost:3000'
    });
    const page = await context.newPage();
    try {
      await page.goto('/');
      await page.getByLabel('Email').fill(email);
      await page.getByLabel('Password').fill(password);
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page.getByText(/Signed in as .*\(salesman\)/i)).toBeVisible();
      await use(page);
    } finally {
      await context.close();
    }
  }
});

export { expect };
