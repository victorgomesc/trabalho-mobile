import { api, authConfig, apiErrorMessage, usesCookieSession } from './api';

export async function login({ email, password }) {
  try {
    const webConfig = usesCookieSession
      ? { ...authConfig(), headers: { 'X-Session-Mode': 'cookie' } }
      : undefined;
    const { data } = await api.post('/auth/login', {
      email: email.trim().toLowerCase(),
      password,
    }, webConfig);
    if (!data?.user?.id || (!usesCookieSession && (typeof data.token !== 'string' || !data.token))) {
      throw new Error('Resposta de autenticação inválida.');
    }
    if (usesCookieSession) {
      try {
        return { user: await getProfile() };
      } catch (error) {
        if (error?.response?.status === 401) {
          throw new Error('O navegador não conseguiu manter a sessão. Verifique a configuração dos cookies.');
        }
        throw error;
      }
    }
    return { token: data.token, user: data.user };
  } catch (error) {
    throw new Error(apiErrorMessage(error, 'Não foi possível entrar.'));
  }
}

export async function logoutOnServer(token) {
  if (usesCookieSession || token) {
    await api.post('/auth/logout', null, authConfig(token));
  }
}

export async function getProfile(token) {
  const { data } = await api.get('/users/me', authConfig(token));
  if (!data?.user?.id || typeof data.user.name !== 'string') throw new Error('Resposta de perfil inválida.');
  return data.user;
}
