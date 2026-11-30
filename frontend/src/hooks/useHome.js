import { useCallback, useEffect, useRef, useState } from 'react';
import { getHomeData } from '../services/homeService';
import { apiErrorMessage } from '../services/api';

export default function useHome(token, onSessionExpired) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const request = useRef(0);
  const load = useCallback(async (refresh = false) => {
    const id = ++request.current;
    setLoading(!refresh);
    setRefreshing(refresh);
    setError(null);
    try {
      const result = await getHomeData(token);
      if (id === request.current) setData(result);
    } catch (e) {
      if (id !== request.current) return;
      if (e?.response?.status === 401) {
        setData(null);
        setError('Sua sessão expirou. Entre novamente.');
        onSessionExpired?.();
      } else setError(apiErrorMessage(e, 'Não foi possível carregar sua carteira.'));
    } finally {
      if (id === request.current) { setLoading(false); setRefreshing(false); }
    }
  }, [token, onSessionExpired]);
  useEffect(() => {
    load();
    return () => { request.current += 1; };
  }, [load]);
  return { data, loading, refreshing, error, reload: () => load(), refresh: () => load(true) };
}
