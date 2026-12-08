import { advertisementPhoto } from '../helpers/advertisementData.js';
import { BasePage } from './basePage.js';

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');
    this.titleInput = this.form.locator('[data-marker="title-input"]');
    this.descriptionInput = this.form.locator('[data-marker="description-input"]');
    this.priceInput = this.form.locator('[data-marker="price-input"]');
    this.quantityToggle = this.form.locator('[data-marker="quantity-toggle"]');
    this.quantityInput = this.form.locator('[data-marker="quantity-input"]');
    this.photoInput = this.form.locator('[data-marker="photo-input"]');
    this.photoPreview = this.form.locator('[data-marker="new-photo-preview-0"]');
    this.submitButton = this.form.locator('[data-marker="submit-button"]');
    this.titleError = this.form.locator('[data-marker="title-error"]');
    this.descriptionError = this.form.locator('[data-marker="description-error"]');
    this.photoError = this.form.locator('[data-marker="photo-error"]');
    this.priceError = this.form.locator('[data-marker="price-error"]');
    this.quantityError = this.form.locator('[data-marker="quantity-error"]');
    this.loginHeading = page.getByRole('heading', { name: 'Вход в аккаунт', exact: true });
  }

  async openForm() {
    await this.open('/advertisements/create');
  }

  async fill({ title, description, price, quantity }) {
    await this.titleInput.fill(title);
    await this.descriptionInput.fill(description);
    await this.priceInput.fill(String(price));
    await this.quantityToggle.click();
    await this.quantityInput.fill(String(quantity));
    await this.photoInput.setInputFiles(advertisementPhoto);
  }

  async submit() {
    await this.submitButton.click();
  }
}
