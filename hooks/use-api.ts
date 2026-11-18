"use client";
import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import type { Envelope } from "@/lib/types";

export function useApi<T>(path: string | null) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    data: T | null;
    error: string;
    meta?: Envelope<T>["meta"];
  }>({ key: "", data: null, error: "" });
  const key = `${path}:${revision}`;
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api
      .get<Envelope<T>>(path, { signal: controller.signal })
      .then((response) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            data: response.data.data,
            error: "",
            meta: response.data.meta,
          });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({ key, data: null, error: errorMessage(error) });
      });
    return () => controller.abort();
  }, [path, key]);
  const reload = useCallback(() => setRevision((v) => v + 1), []);
  return {
    data: result.key === key ? result.data : null,
    error: result.key === key ? result.error : "",
    loading: !!path && result.key !== key,
    meta: result.key === key ? result.meta : undefined,
    reload,
  };
}
