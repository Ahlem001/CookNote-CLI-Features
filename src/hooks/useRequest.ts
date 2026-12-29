import { useEffect, useState } from 'react';
type Result<T> = { loading: boolean; error: string; value?: T };
export function useRequest<T>(load: () => Promise<T>, delay = 0) {
  const [result, setResult] = useState<Result<T>>({ loading: true, error: '' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setResult(previous => ({ ...previous, loading: true, error: '' }));
    const timer = setTimeout(() => {
      load().then(value => { if (active) setResult({ value, loading: false, error: '' }); })
        .catch((error: unknown) => { if (active) setResult({ loading: false, error: error instanceof Error ? error.message : 'Chargement impossible' }); });
    }, delay);
    return () => { active = false; clearTimeout(timer); };
  }, [load, delay, attempt]);
  return { ...result, retry: () => setAttempt(value => value + 1) };
}
