export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', { data: credentials });
  if (!response.ok()) {
    throw new Error(`Вход через API завершился с HTTP ${response.status()}`);
  }

  const { token, user } = await response.json();
  if (!token || !user?.email) {
    throw new Error('В ответе входа ожидаются токен и данные учебного аккаунта');
  }
  return { token, user };
}

export async function applyAuthToLocalStorage(page, baseURL, { token, user }) {
  await page.context().setStorageState({
    cookies: [],
    origins: [{
      origin: new URL(baseURL).origin,
      localStorage: [
        { name: 'auth_token', value: token },
        { name: 'auth_user', value: JSON.stringify(user) },
        { name: 'auth-storage', value: JSON.stringify({ state: { token, user }, version: 0 }) },
      ],
    }],
  });
}
