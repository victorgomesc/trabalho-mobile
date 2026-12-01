import { useCallback, useEffect, useRef, useState } from 'react';
import {
  listAssets,
  createAsset,
  updateAsset,
  deleteAsset,
} from '../services/assetsService';
import { apiErrorMessage } from '../services/api';

export default function useAssets(token, onSessionExpired) {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const request = useRef(0);

  const load = useCallback(
    async (refresh = false) => {
      const id = ++request.current;
      setLoading(!refresh);
      setRefreshing(refresh);
      setError(null);
      try {
        const result = await listAssets(token);
        if (id === request.current) {
          setAssets(Array.isArray(result) ? result : []);
        }
      } catch (e) {
        if (id !== request.current) return;
        if (e?.response?.status === 401) {
          setAssets([]);
          setError('Sua sessão expirou. Entre novamente.');
          onSessionExpired?.();
        } else {
          setError(apiErrorMessage(e, 'Não foi possível carregar os ativos.'));
        }
      } finally {
        if (id === request.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [token, onSessionExpired],
  );

  useEffect(() => {
    load();
    return () => {
      request.current += 1;
    };
  }, [load]);

  const addAsset = useCallback(
    async (payload) => {
      try {
        const created = await createAsset(token, payload);
        setAssets((prev) => [created, ...prev]);
        return created;
      } catch (e) {
        if (e?.response?.status === 401) onSessionExpired?.();
        throw new Error(apiErrorMessage(e, 'Não foi possível cadastrar o ativo.'));
      }
    },
    [token, onSessionExpired],
  );

  const editAsset = useCallback(
    async (id, payload) => {
      try {
        const updated = await updateAsset(token, id, payload);
        setAssets((prev) => prev.map((item) => (item.id === id ? updated : item)));
        return updated;
      } catch (e) {
        if (e?.response?.status === 401) onSessionExpired?.();
        throw new Error(apiErrorMessage(e, 'Não foi possível atualizar o ativo.'));
      }
    },
    [token, onSessionExpired],
  );

  const removeAsset = useCallback(
    async (id) => {
      try {
        await deleteAsset(token, id);
        setAssets((prev) => prev.filter((item) => item.id !== id));
      } catch (e) {
        if (e?.response?.status === 401) onSessionExpired?.();
        throw new Error(apiErrorMessage(e, 'Não foi possível excluir o ativo.'));
      }
    },
    [token, onSessionExpired],
  );

  return {
    assets,
    loading,
    refreshing,
    error,
    reload: () => load(),
    refresh: () => load(true),
    addAsset,
    editAsset,
    removeAsset,
  };
}
