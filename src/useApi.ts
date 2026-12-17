import { useCallback, useEffect, useRef, useState } from 'react';
import { api, errorText } from './api';

/** Загрузить данные по path и (если задан intervalMs) перезагружать их, пока экран открыт и видим. */
export function useApi<T>(path: string, intervalMs?: number) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const loadedPath = useRef<string | null>(null);

  useEffect(() => {
    let alive = true; // игнорируем ответ, если экран уже закрыт
    const load = async (background: boolean) => {
      if (!background) {
        setLoading(true);
        setError(null);
      }
      try {
        const d = await api<T>(path);
        if (!alive) return;
        setData(d);
        setError(null);
        loadedPath.current = path;
      } catch (e) {
        if (alive) setError(errorText(e));
      } finally {
        if (alive && !background) setLoading(false);
      }
    };

    // тот же адрес (поменялся только интервал) — обновляем в фоне, без «Загрузка…»
    if (loadedPath.current === path) load(true);
    else {
      setData(null);
      load(false);
    }

    let timer: ReturnType<typeof setInterval> | undefined;
    if (intervalMs) {
      timer = setInterval(() => {
        if (document.visibilityState === 'visible') load(true);
      }, intervalMs);
    }
    const onVisible = () => {
      if (intervalMs && document.visibilityState === 'visible') load(true);
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [path, intervalMs, attempt]);

  // данные уже есть — обновляем в фоне без «Загрузка…»; после ошибки первой загрузки — загружаем заново
  const reload = useCallback(() => setAttempt((a) => a + 1), []);

  return { data, error, loading, reload };
}
