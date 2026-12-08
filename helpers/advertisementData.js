import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const advertisementPhoto = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function newAdvertisementData() {
  return {
    title: `QA UI ${randomUUID()}`,
    description: 'Учебное объявление для UI-тестов Testboard',
    price: 1234,
    quantity: 2,
  };
}

export function advertisementPagePath(id) {
  return `/advertisements/${id}`;
}
