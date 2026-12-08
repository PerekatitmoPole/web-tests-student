import { advertisementPagePath } from '../helpers/advertisementData.js';

export const advertisementCardSelector = '[data-marker="advertisement-card"]';

export class AdvertisementCard {
  constructor(page, id) {
    const linkSelector = `a[href="${advertisementPagePath(id)}"]`;
    this.root = page.locator(advertisementCardSelector).filter({ has: page.locator(linkSelector) });
    this.link = this.root.locator(linkSelector);
    this.title = this.root.locator('[data-marker="ad-card-title"]');
    this.favoriteButton = this.root.locator('button[data-marker="favorite-button"]');
  }

  async toggleFavorite() {
    await this.favoriteButton.click();
  }

  async open() {
    await this.link.click();
  }
}
