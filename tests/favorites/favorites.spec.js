import { expect, test } from '../../fixtures/labTest.js';
import { advertisementPagePath } from '../../helpers/advertisementData.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';
import { addFromCatalog } from './addFromCatalog.js';

test('F1 новое гостевое избранное пустое', async ({ page }) => {
  const favorites = new FavoritesPage(page);
  await favorites.openFavorites();

  await expect(favorites.title).toBeVisible();
  await expect(favorites.title).toHaveText('Избранное');
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
});

test('F2 добавляет найденное объявление из каталога', async ({ page, advertisements }) => {
  const advertisement = await advertisements.create();
  await addFromCatalog(new CatalogPage(page), advertisement);

  const favorites = new FavoritesPage(page);
  await favorites.openFavorites();
  const card = favorites.card(advertisement.id);
  await expect(card.title).toHaveText(advertisement.title);
  await expect(card.title).toBeVisible();
  await expect(card.link).toHaveAttribute('href', advertisementPagePath(advertisement.id));
});

test('F3 сохраняет объявление в избранном после обновления', async ({ page, advertisements }) => {
  const advertisement = await advertisements.create();
  await addFromCatalog(new CatalogPage(page), advertisement);

  const favorites = new FavoritesPage(page);
  const card = favorites.card(advertisement.id);
  await favorites.openFavorites();
  await expect(card.title).toHaveText(advertisement.title);
  await favorites.reload();

  await expect(card.title).toHaveText(advertisement.title);
  await expect(card.title).toBeVisible();
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
});

test('F4 удаляет единственную карточку из избранного', async ({ page, advertisements }) => {
  const advertisement = await advertisements.create();
  const catalog = new CatalogPage(page);
  await addFromCatalog(catalog, advertisement);

  const favorites = new FavoritesPage(page);
  const card = favorites.card(advertisement.id);
  await favorites.openFavorites();
  await expect(card.title).toHaveText(advertisement.title);
  await card.toggleFavorite();

  await expect(card.root).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);

  const catalogCard = await catalog.findAdvertisement(advertisement);
  await expect(catalogCard.title).toHaveText(advertisement.title);
  await expect(catalogCard.favoriteButton).toHaveAttribute('aria-pressed', 'false');
});

test('F5 поиск без совпадений сохраняет избранное', async ({ page, advertisements }) => {
  const first = await advertisements.create();
  const second = await advertisements.create();
  const catalog = new CatalogPage(page);
  await addFromCatalog(catalog, first);
  await addFromCatalog(catalog, second);

  const favorites = new FavoritesPage(page);
  const firstCard = favorites.card(first.id);
  const secondCard = favorites.card(second.id);
  await favorites.openFavorites();
  await expect(firstCard.title).toHaveText(first.title);
  await expect(secondCard.title).toHaveText(second.title);

  await favorites.search('несовпадение');
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);

  await favorites.search('');
  await expect(favorites.cards).toHaveCount(2);
  await expect(firstCard.title).toHaveText(first.title);
  await expect(firstCard.title).toBeVisible();
  await expect(secondCard.title).toHaveText(second.title);
  await expect(secondCard.title).toBeVisible();
  await expect(firstCard.favoriteButton).toHaveAttribute('aria-pressed', 'true');
  await expect(secondCard.favoriteButton).toHaveAttribute('aria-pressed', 'true');
});
