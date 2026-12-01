import { api, authConfig } from './api';

export async function getPortfolioData(token) {
  const config = authConfig(token);
  const [portfolio, positions] = await Promise.all([
    api.get('/portfolio', config),
    api.get('/positions', config),
  ]);
  return { summary: portfolio.data, positions: positions.data };
}

export async function createPosition(token, payload) {
  await api.post('/positions', payload, authConfig(token));
}

export async function updatePosition(token, id, payload) {
  await api.patch(`/positions/${id}`, payload, authConfig(token));
}

export async function deletePosition(token, id) {
  await api.delete(`/positions/${id}`, authConfig(token));
}
