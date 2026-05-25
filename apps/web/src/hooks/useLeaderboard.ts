"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import type { SessionMode } from "@modernjs/shared";

export type LeaderboardCategory = "javascript" | "typescript" | "css" | "html" | "general";

export function useLeaderboard(
  category: LeaderboardCategory | null,
  mode: SessionMode = "classic",
  pageSize = 10
) {
  const [offset, setOffset] = useState(0);

  const { data, isLoading, isError } = trpc.leaderboard.list.useQuery({
    limit: pageSize,
    offset,
    category: category ?? undefined,
    mode,
  });

  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / pageSize);
  const currentPage = Math.floor(offset / pageSize) + 1;

  return {
    entries: data?.data ?? [],
    isLoading,
    isError,
    total,
    totalPages,
    currentPage,
    nextPage: () => setOffset((o) => o + pageSize),
    prevPage: () => setOffset((o) => Math.max(0, o - pageSize)),
    resetPage: () => setOffset(0),
    hasNext: offset + pageSize < total,
    hasPrev: offset > 0,
  };
}
