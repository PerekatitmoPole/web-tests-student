import { test, expect } from '../../fixtures/auth.fixture.js';
import { studentEmail } from '../../helpers/studentEmail.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { RegistrationPage } from '../../pages/registrationPage.js';

async function openGuestLogin(page) {
  const mainPage = new MainPage(page);
  await mainPage.openHome();
  await mainPage.openLogin();
  return new LoginPopupPage(page);
}

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  const loginPopup = await openGuestLogin(page);
  await loginPopup.submit();

  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('поле email сохраняет введённое значение', async ({ page }) => {
  const loginPopup = await openGuestLogin(page);
  const email = studentEmail();
  await loginPopup.fillEmail(email);

  await expect(loginPopup.emailInput).toHaveValue(email);
});

test('ссылка в форме входа открывает регистрацию', async ({ page }) => {
  const loginPopup = await openGuestLogin(page);
  const registration = new RegistrationPage(page);
  await loginPopup.openRegistration();

  await expect(page).toHaveURL('/auth/register');
  await expect(registration.heading).toBeVisible();
});

test('вход через API открывает профиль с email учебного аккаунта', async ({ authedPage, credentials }) => {
  const mainPage = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  await mainPage.openHome();
  await mainPage.openProfile();

  await expect(authedPage).toHaveURL('/my/profile');
  await expect(profile.email).toBeVisible();
  await expect(profile.email).toHaveText(credentials.email);
});
