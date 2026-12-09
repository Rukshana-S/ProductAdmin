import { useCallback, useEffect, useState } from 'react';
import { getProducts } from '../services/api';

/**
 * Shared hook to load and manage the products collection from the backend.
 */
export function useProducts({ immediate = true } = {}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchProducts = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProducts(signal);
      setProducts(data);
      setLastUpdated(new Date());
      return data;
    } catch (err) {
      if (err?.name === 'AbortError') {
        return null;
      }
      setError(err?.message || 'Failed to load products.');
      return null;
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!immediate) return undefined;

    const controller = new AbortController();

    (async () => {
      try {
        const data = await getProducts(controller.signal);
        if (!controller.signal.aborted) {
          setProducts(data);
          setError(null);
          setLastUpdated(new Date());
        }
      } catch (err) {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setError(err?.message || 'Failed to load products.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      controller.abort();
    };
  }, [immediate]);

  const refreshProducts = useCallback(() => fetchProducts(), [fetchProducts]);

  return {
    products,
    setProducts,
    loading,
    error,
    lastUpdated,
    refreshProducts,
  };
}
