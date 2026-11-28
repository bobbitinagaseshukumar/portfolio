import { useState, useCallback } from 'react';
import { ApiError } from '../api/client';

export interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
}

export function useApi<T>() {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const execute = useCallback(async (apiCall: () => Promise<T>): Promise<T | null> => {
    setState({ data: null, loading: true, error: null });
    try {
      const result = await apiCall();
      setState({ data: result, loading: false, error: null });
      return result;
    } catch (err: any) {
      const apiErr = err instanceof ApiError ? err : new ApiError(err.message || 'Unknown error');
      setState({ data: null, loading: false, error: apiErr });
      return null;
    }
  }, []);

  return { ...state, execute };
}
