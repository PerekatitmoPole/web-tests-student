import { advertisementCardSelector } from '../../components/advertisementCard.js';
import { expect, test } from '../../fixtures/labTest.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';

test('гость видит пять последних объявлений, меняет порядок и очищает историю', async ({ page, advertisements }) => {
  test.setTimeout(60_000);

  const details = new AdvertisementPage(page);
  const history = page.getByRole('main');
  const cards = history.locator(advertisementCardSelector);
  const titles = cards.locator('[data-marker="ad-card-title"]');

  const viewedTitles = await test.step('Гость открывает шесть тестовых объявлений', async () => {
    const openedTitles = [];
    for (let index = 0; index < 6; index++) {
      const advertisement = await advertisements.create();
      await details.openAdvertisement(advertisement.id);
      await expect(details.title).toHaveText(advertisement.title);
      openedTitles.push(advertisement.title);
    }
    return openedTitles;
  });

  const lastFive = viewedTitles.slice(-5);

  await test.step('В истории остались пять последних объявлений, новые сверху', async () => {
    await page.getByRole('link', { name: 'Недавно просмотренные', exact: true }).click();
    await expect(history.getByRole('heading', { name: 'Недавно просмотренные', exact: true })).toBeVisible();
    await expect(cards.filter({ visible: true })).toHaveCount(5);
    await expect(titles).toHaveText([...lastFive].reverse());
  });

  await test.step('История показывает те же объявления в обратном порядке', async () => {
    await history.getByRole('button', { name: 'Сначала новые', exact: true }).click();
    await expect(history.getByRole('button', { name: 'Сначала старые', exact: true })).toBeVisible();
    await expect(titles).toHaveText(lastFive);
  });

  await test.step('После очистки история пуста', async () => {
    await history.getByRole('button', { name: 'Очистить историю', exact: true }).click();
    await expect(cards).toHaveCount(0);
    await expect(history.getByText('Вы ещё не смотрели объявления', { exact: true })).toBeVisible();
  });
});
