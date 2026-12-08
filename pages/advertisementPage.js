import { advertisementPagePath } from '../helpers/advertisementData.js';
import { BasePage } from './basePage.js';

export class AdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.root = page.locator('[data-marker="ad-detail-page"]');
    this.title = this.root.locator('[data-marker="ad-title"]');
    this.description = this.root.locator('[data-marker="ad-description"]');
    this.price = this.root.locator('[data-marker="ad-price"]');
    this.quantity = this.root.locator('[data-marker="ad-quantity"]');
    this.photo = this.root.locator('img[alt$=" - фото 1"]');
    this.favoriteButton = this.root.locator('button[data-marker="favorite-button"]');
  }

  async openAdvertisement(id) {
    await this.open(advertisementPagePath(id));
  }

  async toggleFavorite() {
    await this.favoriteButton.click();
  }
}
