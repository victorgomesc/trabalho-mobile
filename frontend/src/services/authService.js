import { api, authConfig, apiErrorMessage } from './api';

export async function login({ email, password }) {
  try {
    const { data } = await api.post('/auth/login', { email: email.trim().toLowerCase(), password });
    if (typeof data?.token !== 'string' || !data.token || !data?.user?.id) {
      throw new Error('Resposta de autenticação inválida.');
    }
    return { token: data.token, user: data.user };
  } catch (error) {
    throw new Error(apiErrorMessage(error, 'Não foi possível entrar.'));
  }
}

export async function getProfile(token) {
  const { data } = await api.get('/users/me', authConfig(token));
  if (!data?.user?.id || typeof data.user.name !== 'string') throw new Error('Resposta de perfil inválida.');
  return data.user;
}
