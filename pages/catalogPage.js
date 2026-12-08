import { AdvertisementCard } from '../components/advertisementCard.js';
import { MainPage } from './mainPage.js';

export class CatalogPage extends MainPage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
  }

  async findAdvertisement({ id, title }) {
    await this.openHome();
    await this.searchInput.fill(title);
    return new AdvertisementCard(this.page, id);
  }
}
