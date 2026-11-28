import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
  }

  async openHome() {
    await this.open('/');
  }

  async openLoginPopup() {
    await this.loginButton.click();
  }
}
