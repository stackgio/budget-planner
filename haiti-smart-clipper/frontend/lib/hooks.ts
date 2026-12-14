"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Load data and keep it fresh. Polls every `interval` ms while `poll` returns true. */
export function useResource<T>(loader: () => Promise<T>, deps: unknown[], opts?: { interval?: number; poll?: (d: T | undefined) => boolean }) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const pollRef = useRef(opts?.poll);
  pollRef.current = opts?.poll;

  const reload = useCallback(async () => {
    try {
      const d = await loaderRef.current();
      setData(d);
      setError(null);
      return d;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return undefined;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    const interval = opts?.interval ?? 1500;
    const t = setInterval(() => {
      if (pollRef.current ? pollRef.current(data) : false) reload();
    }, interval);
    return () => clearInterval(t);
  }, [data, opts?.interval, reload]);

  return { data, setData, error, loading, reload };
}
