import { api, authConfig } from './api';

export async function listAssets(token) {
  const response = await api.get('/assets', authConfig(token));
  return response.data;
}

export async function createAsset(token, payload) {
  const response = await api.post('/assets', payload, authConfig(token));
  return response.data;
}

export async function updateAsset(token, id, payload) {
  const response = await api.patch(`/assets/${id}`, payload, authConfig(token));
  return response.data;
}

export async function deleteAsset(token, id) {
  await api.delete(`/assets/${id}`, authConfig(token));
}
