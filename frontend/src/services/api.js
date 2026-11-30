import axios from 'axios';
import { Platform } from 'react-native';

export const usesCookieSession = Platform.OS === 'web';

const baseURL = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
export const api = axios.create({ baseURL, timeout: 15000, headers: { Accept: 'application/json' } });
api.interceptors.request.use(config => {
  if (!baseURL) throw new Error('Configure EXPO_PUBLIC_API_URL no arquivo .env do frontend.');
  return config;
});

/** @param {string | null} [token] */
export function authConfig(token) {
  if (usesCookieSession) return { withCredentials: true };
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
}

export function apiErrorMessage(error, fallback = 'Não foi possível concluir a operação.') {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') return 'A API demorou para responder. Tente novamente.';
    if (!error.response) return 'Não foi possível conectar à API. Verifique a conexão e o endereço do servidor.';
    const { status, data } = error.response;
    if (status >= 500) return 'Erro interno do servidor. Tente novamente.';
    if (status === 422 && data?.details) {
      const details = Object.values(data.details).flat().filter(item => typeof item === 'string');
      if (details.length) return details.join('\n');
    }
    if (typeof data?.error === 'string') return data.error;
    return fallback;
  }
  return error?.message || fallback;
}
