import { newAdvertisementData } from '../helpers/advertisementData.js';
import {
  advertisementAPIPath,
  deleteOwnedAdvertisement,
  isAdvertisementCreation,
  publishAdvertisement,
} from '../helpers/testboardApi.js';
import { expect, test as base } from './auth.fixture.js';

export { expect };

export const test = base.extend({
  blockedCreations: async ({ authedPage, baseURL }, use) => {
    const attempts = [];
    const origin = new URL(baseURL).origin;
    const matches = url => url.origin === origin && url.pathname === advertisementAPIPath;
    const handle = async route => {
      const request = route.request();
      if (isAdvertisementCreation(request)) {
        attempts.push(request.url());
        await route.abort();
      } else {
        await route.fallback();
      }
    };

    await authedPage.route(matches, handle);
    try {
      await use(attempts);
    } finally {
      await authedPage.unroute(matches, handle);
    }
  },

  advertisements: async ({ request, auth: seller, baseURL }, use) => {
    if (!seller.user.id) throw new Error('В ответе входа ожидается ID учебного аккаунта');
    const ids = new Set();
    const pendingPublications = [];
    const origin = new URL(baseURL).origin;

    function remember(id) {
      const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
      if (typeof id !== 'string' || !uuid.test(id)) {
        throw new Error('Ответ о создании должен содержать UUID для очистки');
      }
      ids.add(id);
    }

    try {
      await use({
        async create(overrides = {}) {
          const data = { ...newAdvertisementData(), ...overrides };
          const { id } = await publishAdvertisement(request, seller, data);
          remember(id);
          return { ...data, id };
        },
        waitForPublication(page) {
          const publication = page.waitForResponse(response =>
            new URL(response.url()).origin === origin && isAdvertisementCreation(response.request()),
          { timeout: 15_000 }).then(async response => {
            expect(response.status(), 'Статус ответа на публикацию объявления через форму').toBe(201);
            const { id } = await response.json();
            remember(id);
            return id;
          });
          pendingPublications.push(publication);
          return publication;
        },
      });
    } finally {
      await Promise.allSettled(pendingPublications);
      const errors = [];
      for (const id of ids) {
        try {
          await deleteOwnedAdvertisement(request, seller, id);
        } catch (error) {
          errors.push(error);
        }
      }
      if (errors.length) {
        const details = errors.map(error => error.message).join('\n');
        throw new AggregateError(errors, `Не завершилась очистка тестовых объявлений\n${details}`);
      }
    }
  },
});
