import { readFile } from 'node:fs/promises';
import { advertisementPhoto } from './advertisementData.js';

export const advertisementAPIPath = '/api/v1/advertisement';

function expectStatus(response, status, action) {
  if (response.status() !== status) {
    throw new Error(`${action}. Ожидался HTTP ${status}, получен ${response.status()}`);
  }
}

export function isAdvertisementCreation(request) {
  return request.method() === 'POST' && new URL(request.url()).pathname === advertisementAPIPath;
}

export async function publishAdvertisement(request, seller, { title, description, price, quantity }) {
  const response = await request.post(advertisementAPIPath, {
    headers: { Authorization: `Bearer ${seller.token}` },
    timeout: 8_000,
    multipart: {
      title,
      description,
      price: String(price),
      quantity: String(quantity),
      photos: {
        name: 'test-photo.png',
        mimeType: 'image/png',
        buffer: await readFile(advertisementPhoto),
      },
    },
  });
  expectStatus(response, 201, 'Подготовка объявления через API');
  return response.json();
}

export async function deleteOwnedAdvertisement(request, seller, id) {
  const options = {
    params: { id },
    headers: { Authorization: `Bearer ${seller.token}` },
    timeout: 8_000,
  };
  const existing = await request.get(advertisementAPIPath, options);
  if (existing.status() === 404) return;

  expectStatus(existing, 200, `Получение объявления ${id} перед очисткой`);
  const advertisement = await existing.json();
  if (advertisement.id !== id || advertisement.user_id !== seller.user.id) {
    throw new Error(`Ожидалось объявление ${id} владельца ${seller.user.id}, получено ${advertisement.id} владельца ${advertisement.user_id}`);
  }

  const deleted = await request.delete(advertisementAPIPath, options);
  if (deleted.status() !== 404) expectStatus(deleted, 204, `Очистка объявления ${id}`);
}
