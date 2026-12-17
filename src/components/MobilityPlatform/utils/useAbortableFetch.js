import { useState, useEffect } from 'react';

/**
 * Calls fetchData(setData, signal) when enabled, and aborts it when disabled or unmounted.
 * isLoaded tells an empty result apart from one still loading.
 */
const useAbortableFetch = (fetchData, enabled) => {
  const [data, setData] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    if (enabled) {
      setIsLoaded(false);
      fetchData(setData, signal).then(() => {
        if (!signal.aborted) setIsLoaded(true);
      });
    }
    return () => controller.abort();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  return { data, isLoaded };
};

export default useAbortableFetch;
