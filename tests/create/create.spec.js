import { expect, test } from '../../fixtures/labTest.js';
import { advertisementPagePath, newAdvertisementData } from '../../helpers/advertisementData.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

async function expectFormValues(form, { title, description, price, quantity }) {
  await expect(form.form).toBeVisible();
  await expect(form.titleInput).toHaveValue(title);
  await expect(form.descriptionInput).toHaveValue(description);
  await expect(form.priceInput).toHaveValue(String(price));
  await expect(form.quantityInput).toBeVisible();
  await expect(form.quantityInput).toHaveValue(String(quantity));
  await expect(form.photoPreview).toBeVisible();
}

async function expectVisibleError(locator, message) {
  await expect(locator).toHaveText(message);
  await expect(locator, `Сообщение «${message}» должно быть видно`).toBeVisible();
}

test.describe('Создание объявления продавцом', () => {
  test('C1 публикует объявление и находит его в профиле и каталоге', async ({ authedPage, advertisements }) => {
    const form = new CreateAdvertisementPage(authedPage);
    const data = newAdvertisementData();
    await form.openForm();
    await form.fill(data);

    const [id] = await Promise.all([
      advertisements.waitForPublication(authedPage),
      form.submit(),
    ]);
    await expect(authedPage).toHaveURL('/my/advertisements');

    const main = new MainPage(authedPage);
    const profile = new ProfilePage(authedPage);
    const myAdvertisements = new MyAdvertisementsPage(authedPage);
    await main.openProfile();
    await expect(authedPage).toHaveURL('/my/profile');
    await profile.openMyAdvertisements();
    await expect(authedPage).toHaveURL('/my/advertisements');
    await expect(myAdvertisements.advertisementTitle(data.title)).toBeVisible();

    const catalog = new CatalogPage(authedPage);
    const card = await catalog.findAdvertisement({ id, title: data.title });
    await expect(card.title).toHaveText(data.title);
    await expect(card.title).toBeVisible();
    await card.open();
    await expect(authedPage).toHaveURL(advertisementPagePath(id));

    const details = new AdvertisementPage(authedPage);
    const price = new Intl.NumberFormat('ru-RU').format(data.price);
    await expect(details.title).toHaveText(data.title);
    await expect(details.description).toHaveText(data.description);
    await expect(details.price).toHaveText(`${price} ₽`);
    await expect(details.quantity).toHaveText(`В наличии ${data.quantity} шт.`);
    await expect(details.photo).toBeVisible();
    await expect.poll(
      () => details.photo.evaluate(photo => photo.naturalWidth),
      { message: 'Фотография опубликованного объявления должна загрузиться' },
    ).toBeGreaterThan(0);
  });

  test('C2 показывает ошибки обязательных полей', async ({ authedPage, blockedCreations }) => {
    const form = new CreateAdvertisementPage(authedPage);
    await form.openForm();
    await form.submit();

    await expectVisibleError(form.titleError, 'Введите название объявления');
    await expectVisibleError(form.descriptionError, 'Добавьте описание');
    await expectVisibleError(form.photoError, 'Загрузите хотя бы одну фотографию');
    await expect(form.form).toBeVisible();
    await expect(authedPage).toHaveURL('/advertisements/create');
    expect(blockedCreations, 'Пустая форма не должна отправлять запрос на создание').toEqual([]);
  });

  test('C4 цена выше максимума блокирует публикацию', async ({ authedPage, blockedCreations }) => {
    const form = new CreateAdvertisementPage(authedPage);
    const data = { ...newAdvertisementData(), price: 1_000_001 };
    await form.openForm();
    await form.fill(data);
    await form.submit();

    await expectVisibleError(form.priceError, 'Цена не должна превышать 1 000 000 ₽');
    await expectFormValues(form, data);
    await expect(authedPage).toHaveURL('/advertisements/create');
    expect(blockedCreations, 'Цена выше максимума не должна отправлять запрос на создание').toEqual([]);
  });

  test('C5 количество выше максимума блокирует публикацию', async ({ authedPage, blockedCreations }) => {
    const form = new CreateAdvertisementPage(authedPage);
    const data = { ...newAdvertisementData(), quantity: 101 };
    await form.openForm();
    await form.fill(data);
    await form.submit();

    await expectVisibleError(form.quantityError, 'Количество не должно превышать 100');
    await expectFormValues(form, data);
    await expect(authedPage).toHaveURL('/advertisements/create');
    expect(blockedCreations, 'Количество выше максимума не должно отправлять запрос на создание').toEqual([]);
  });
});

test('C3 гостя перенаправляет со страницы создания на вход', async ({ page }) => {
  const form = new CreateAdvertisementPage(page);
  await form.openForm();

  await expect(page).toHaveURL('/auth/login');
  await expect(form.loginHeading).toBeVisible();
});
