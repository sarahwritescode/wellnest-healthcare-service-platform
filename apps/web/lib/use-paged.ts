"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Pagination } from "@/lib/types";

// Loads one page of a list from the API (10 items per page) and reloads when the filters or the page change.
// "key" is the name of the list inside the API's answer, for example "doctors".
export function usePaged<T>(path: string, key: string, filters: Record<string, string> = {}) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: T[]; pagination: Pagination } | null>(null);
  const [failed, setFailed] = useState(false);

  // Empty filters are left out of the address.
  const query = new URLSearchParams({
    ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)),
    page: String(page),
    limit: "10",
  }).toString();

  const reload = useCallback(
    () =>
      api<Record<string, unknown>>(`${path}?${query}`)
        .then((d) => setData({ items: d[key] as T[], pagination: d.pagination as Pagination }))
        .catch(() => setFailed(true)),
    [path, key, query],
  );
  useEffect(() => void reload(), [reload]);

  return { data, failed, page, setPage, reload };
}
