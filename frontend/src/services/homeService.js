import { api } from './api';
import { getProfile } from './authService';
import { getPortfolioData } from './portfolioService';
import { adaptHome } from '../utils/homeAdapter';

export async function getHomeData(token) {
  const [user, portfolio, assets] = await Promise.all([
    getProfile(token),
    getPortfolioData(token),
    api.get('/assets'),
  ]);
  return adaptHome(user, portfolio.summary, portfolio.positions, assets.data);
}
