export class LoginPopupPage {
  constructor(page) {
    this.emailInput = page.locator('[data-marker="email-input"]');
    this.submitButton = page.locator('[data-marker="login-submit-button"]');
    this.emailError = page.locator('[data-marker="email-error"]');
    this.passwordError = page.locator('[data-marker="password-error"]');
    this.registrationLink = page.locator('[data-marker="login-modal-register-link"]');
  }

  async fillEmail(email) {
    await this.emailInput.fill(email);
  }

  async submit() {
    await this.submitButton.click();
  }

  async goToRegistration() {
    await this.registrationLink.click();
  }
}
