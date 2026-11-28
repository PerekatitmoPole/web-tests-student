import { test, expect } from '@playwright/test';
import { studentEmail } from '../../helpers/studentEmail.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { MainPage } from '../../pages/mainPage.js';

test.beforeEach(async ({ page }) => {
  const mainPage = new MainPage(page);
  await mainPage.openHome();
  await mainPage.openLoginPopup();
});

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  const loginPopup = new LoginPopupPage(page);
  await loginPopup.submit();

  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('поле email сохраняет введённое значение', async ({ page }) => {
  const loginPopup = new LoginPopupPage(page);
  const email = studentEmail();
  await loginPopup.fillEmail(email);

  await expect(loginPopup.emailInput).toHaveValue(email);
});

test('ссылка в форме входа открывает регистрацию', async ({ page }) => {
  const loginPopup = new LoginPopupPage(page);
  await loginPopup.goToRegistration();

  await expect(page).toHaveURL('/auth/register');
  await expect(page.getByRole('heading', { name: 'Регистрация', exact: true })).toBeVisible();
});
