import { AdvertisementCard, advertisementCardSelector } from '../components/advertisementCard.js';
import { BasePage } from './basePage.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.locator('[data-marker="favorites-title"]');
    this.emptyMessage = page.getByRole('heading', { name: 'В избранном пока пусто', exact: true });
    this.cards = page.locator(advertisementCardSelector);
    this.searchInput = page.locator('[data-marker="favorites-search"]');
    this.sortSelect = page.locator('[data-marker="favorites-sort"]');
  }

  async openFavorites() {
    await this.open('/favorites');
  }

  async reload() {
    await this.page.reload();
  }

  async search(query) {
    await this.searchInput.fill(query);
  }

  async sortByPrice(direction) {
    await this.sortSelect.selectOption(`price:${direction}`);
  }

  async cardIds() {
    const links = this.cards.locator('a[href^="/advertisements/"]');
    return links.evaluateAll(links => links.map(link => link.getAttribute('href').split('/').at(-1)));
  }

  card(id) {
    return new AdvertisementCard(this.page, id);
  }
}
