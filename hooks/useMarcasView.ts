"use client";

import { useMemo, useState } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { DEFAULT_TABLE_PAGE_SIZE } from "@/constants/dashboard";

export function useMarcasView() {
  const { data, isAdmin } = useDashboard();
  const [query, setQuery] = useState("");
  const [pageState, setPageState] = useState<{ query: string; page: number }>({
    query: "",
    page: 1,
  });

  const filteredBrands = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.clients
      .filter(
        (c) =>
          !q ||
          [c.name, c.contact, c.origin].join(" ").toLowerCase().includes(q)
      )
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
  }, [data.clients, query]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBrands.length / DEFAULT_TABLE_PAGE_SIZE)
  );
  const rawPage = pageState.query === query ? pageState.page : 1;
  const currentPage = Math.min(Math.max(1, rawPage), totalPages);

  const paginatedBrands = useMemo(() => {
    const start = (currentPage - 1) * DEFAULT_TABLE_PAGE_SIZE;
    return filteredBrands.slice(start, start + DEFAULT_TABLE_PAGE_SIZE);
  }, [filteredBrands, currentPage]);

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    setPageState({ query: nextQuery, page: 1 });
  };

  const setPage = (nextPage: number) => {
    setPageState({ query, page: nextPage });
  };

  return {
    isAdmin,
    totalClientsCount: data.clients.length,
    query,
    setQuery: handleQueryChange,
    filteredBrands,
    paginatedBrands,
    currentPage,
    totalPages,
    pageSize: DEFAULT_TABLE_PAGE_SIZE,
    setPage,
  };
}
