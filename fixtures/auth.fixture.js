import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { applyAuthToLocalStorage, login } from '../helpers/auth.js';

export const test = base.extend({
  credentials: async ({}, use) => {
    await use(loadCredentials());
  },

  auth: async ({ request, credentials }, use) => {
    await use(await login(request, credentials));
  },

  authedPage: async ({ page, baseURL, auth }, use) => {
    await applyAuthToLocalStorage(page, baseURL, auth);
    await use(page);
  },
});

export { expect };
