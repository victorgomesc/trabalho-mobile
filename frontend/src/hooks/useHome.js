import { useCallback, useEffect, useRef, useState } from 'react';
import { getHomeData } from '../services/homeService';

export default function useHome() {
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
      const result = await getHomeData();
      if (id === request.current) setData(result);
    } catch (e) {
      if (id === request.current) setError('Não foi possível carregar sua carteira. Tente novamente.');
    } finally {
      if (id === request.current) { setLoading(false); setRefreshing(false); }
    }
  }, []);

  useEffect(() => {
    load();
    return () => { request.current += 1; };
  }, [load]);
  return { data, loading, refreshing, error, reload: () => load(), refresh: () => load(true) };
}
