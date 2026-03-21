"use client";

import { useState, useEffect, useCallback } from "react";

type FetchState<T> =
  | { status: "idle"; data: null; error: null }
  | { status: "loading"; data: null; error: null }
  | { status: "success"; data: T; error: null }
  | { status: "error"; data: null; error: string };

/**
 * Generic hook for fetching data from an async function.
 * Handles loading, success, and error states consistently.
 */
export function useAsyncData<T>(
  fetchFn: () => Promise<T>,
  deps: unknown[] = [],
): FetchState<T> & { refetch: () => void } {
  const [state, setState] = useState<FetchState<T>>({
    status: "idle",
    data: null,
    error: null,
  });

  const execute = useCallback(async () => {
    setState({ status: "loading", data: null, error: null });
    try {
      const data = await fetchFn();
      setState({ status: "success", data, error: null });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unknown error occurred";
      setState({ status: "error", data: null, error: message });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    execute();
  }, [execute]);

  return { ...state, refetch: execute };
}
