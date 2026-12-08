import { expect } from '@playwright/test';

export async function addFromCatalog(catalog, advertisement) {
  const card = await catalog.findAdvertisement(advertisement);
  await expect(card.title).toHaveText(advertisement.title);
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'false');
  await card.toggleFavorite();
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
  return card;
}
