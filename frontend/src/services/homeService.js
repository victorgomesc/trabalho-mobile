import { api, authConfig } from './api';
import { getProfile } from './authService';
import { adaptHome } from '../utils/homeAdapter';

export async function getHomeData(token) {
  const config = authConfig(token);
  const [user, portfolio, positions, assets] = await Promise.all([
    getProfile(token),
    api.get('/portfolio', config),
    api.get('/positions', config),
    api.get('/assets'),
  ]);
  return adaptHome(user, portfolio.data, positions.data, assets.data);
}
