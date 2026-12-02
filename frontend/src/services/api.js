
import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const usesCookieSession = Platform.OS === 'web';

// Define automaticamente o endereço da API
function getBaseURL() {
  const envUrl = process.env.EXPO_PUBLIC_API_URL
    ?.trim()
    .replace(/\/+$/, '');

  // Prioriza a URL configurada manualmente
  if (envUrl) {
    return envUrl;
  }

  // Em produção, exige uma URL configurada
  if (!__DEV__) {
    return undefined;
  }

  // Execução no navegador
  if (Platform.OS === 'web') {
    return 'http://localhost:3333/api';
  }

  // Detecta o endereço do servidor Expo
  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(':')[0];

  if (
    host &&
    !['localhost', '127.0.0.1', '0.0.0.0'].includes(host)
  ) {
    return `http://${host}:3333/api`;
  }

  return undefined;
}

const baseURL = getBaseURL();

// Logs para auxiliar no desenvolvimento
if (__DEV__) {
  console.log('Host Expo:', Constants.expoConfig?.hostUri);
  console.log('URL da API:', baseURL);
}

// Configuração do cliente HTTP
export const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

// Interceptor de requisições
api.interceptors.request.use(config => {
  if (!baseURL) {
    throw new Error(
      'Não foi possível identificar o endereço da API. Configure EXPO_PUBLIC_API_URL no arquivo .env do frontend.'
    );
  }

  return config;
});

/** @param {string | null} [token] */
export function authConfig(token) {
  if (usesCookieSession) {
    return { withCredentials: true };
  }

  return token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : {};
}

// Tratamento das mensagens de erro
export function apiErrorMessage(
  error,
  fallback = 'Não foi possível concluir a operação.'
) {
  if (axios.isAxiosError(error)) {
    if (
      error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT'
    ) {
      return 'A API demorou para responder. Tente novamente.';
    }

    if (!error.response) {
      return 'Não foi possível conectar à API. Verifique a conexão e o endereço do servidor.';
    }

    const { status, data } = error.response;

    if (status >= 500) {
      return 'Erro interno do servidor. Tente novamente.';
    }

    if (status === 422 && data?.details) {
      const details = Object.values(data.details)
        .flat()
        .filter(item => typeof item === 'string');

      if (details.length) {
        return details.join('\n');
      }
    }

    if (typeof data?.error === 'string') {
      return data.error;
    }

    return fallback;
  }

  return error?.message || fallback;
}