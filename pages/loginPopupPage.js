import { BasePage } from './basePage.js';

export class LoginPopupPage extends BasePage {
  constructor(page) {
    super(page);
    const popup = page.locator('[data-marker="login-modal"]');
    this.emailInput = popup.locator('[data-marker="email-input"]');
    this.submitButton = popup.locator('[data-marker="login-submit-button"]');
    this.emailError = popup.locator('[data-marker="email-error"]');
    this.passwordError = popup.locator('[data-marker="password-error"]');
    this.registrationLink = popup.locator('[data-marker="login-modal-register-link"]');
  }

  async fillEmail(email) {
    await this.emailInput.fill(email);
  }

  async submit() {
    await this.submitButton.click();
  }

  async openRegistration() {
    await this.registrationLink.click();
  }
}
