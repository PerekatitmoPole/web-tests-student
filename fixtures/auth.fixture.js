import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { applyAuthToLocalStorage, login } from '../helpers/auth.js';

export const test = base.extend({
  credentials: async ({}, use) => {
    await use(loadCredentials());
  },

  authedPage: async ({ request, page, baseURL, credentials }, use) => {
    const auth = await login(request, credentials);
    await applyAuthToLocalStorage(page, baseURL, auth);
    await use(page);
  },
});

export { expect };
