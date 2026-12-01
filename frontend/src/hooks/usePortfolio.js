import { useCallback, useEffect, useRef, useState } from 'react';
import { apiErrorMessage } from '../services/api';
import { createPosition, deletePosition, getPortfolioData, updatePosition } from '../services/portfolioService';

export default function usePortfolio(token, onSessionExpired) {
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const request = useRef(0);
  const mounted = useRef(false);

  const load = useCallback(() => {
    const id = ++request.current;
    return getPortfolioData(token)
      .then((result) => {
        if (id === request.current) setData(result);
      })
      .catch((failure) => {
        if (id !== request.current) return;
        if (failure?.response?.status === 401) {
          onSessionExpired();
        } else {
          setError(apiErrorMessage(failure, 'Não foi possível carregar a carteira.'));
        }
      })
      .finally(() => {
        if (id === request.current) setRefreshing(false);
      });
  }, [token, onSessionExpired]);

  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
      request.current += 1;
    };
  }, [load]);

  function reload() {
    setRefreshing(true);
    setError(null);
    return load();
  }

  async function mutate(operation, fallback) {
    try {
      await operation();
    } catch (failure) {
      if (mounted.current && failure?.response?.status === 401) onSessionExpired();
      throw new Error(apiErrorMessage(failure, fallback));
    }
    if (mounted.current) await reload();
  }

  return {
    data,
    loading: !data && !error,
    refreshing,
    error,
    reload,
    save: (position, payload) => mutate(
      () => position ? updatePosition(token, position.id, payload) : createPosition(token, payload),
      'Não foi possível salvar a posição.',
    ),
    remove: (id) => mutate(() => deletePosition(token, id), 'Não foi possível excluir a posição.'),
  };
}
