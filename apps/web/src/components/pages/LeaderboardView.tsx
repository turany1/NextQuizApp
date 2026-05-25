"use client";

import { useState } from "react";
import { Navbar } from "@/components/organisms/Navbar/Navbar";
import { Typography } from "@/components/atoms/Typography/Typography";
import { LeaderboardTable } from "@/components/organisms/LeaderboardTable/LeaderboardTable";
import { Button } from "@/components/atoms/Button/Button";
import { useLeaderboard, type LeaderboardCategory } from "@/hooks/useLeaderboard";
import { Card } from "@/components/atoms/Card/Card";
import { cn } from "@/lib/utils";
import type { SessionMode } from "@modernjs/shared";

const tabs: { value: LeaderboardCategory; label: string }[] = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "css", label: "CSS" },
  { value: "html", label: "HTML" },
  { value: "general", label: "General Web" },
];

const modeTabs: { value: SessionMode; label: string; sub: string }[] = [
  { value: "classic", label: "Classic", sub: "ranked by accuracy" },
  { value: "wager", label: "Wager", sub: "ranked by final bank" },
];

export function LeaderboardView() {
  const [category, setCategory] = useState<LeaderboardCategory>("javascript");
  const [mode, setMode] = useState<SessionMode>("classic");
  const { entries, isLoading, totalPages, currentPage, nextPage, prevPage, resetPage, hasNext, hasPrev } =
    useLeaderboard(category, mode);

  function pickCategory(c: LeaderboardCategory) {
    if (c === category) return;
    setCategory(c);
    resetPage();
  }

  function pickMode(m: SessionMode) {
    if (m === mode) return;
    setMode(m);
    resetPage();
  }

  const activeMode = modeTabs.find((t) => t.value === mode)!;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="flex items-start justify-center min-h-[calc(100vh-65px)] px-4 py-8">
        <div className="w-full max-w-2xl flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <Typography.Heading as="h1" size="xl" color="primary">
              Leaderboard
            </Typography.Heading>
            {totalPages > 1 && (
              <Typography.Text size="sm" color="muted">
                Page {currentPage} of {totalPages}
              </Typography.Text>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Game mode"
            className="flex gap-2 rounded-lg border border-surface-light bg-surface/60 p-1"
          >
            {modeTabs.map((t) => {
              const active = t.value === mode;
              return (
                <button
                  key={t.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => pickMode(t.value)}
                  className={cn(
                    "flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors text-left",
                    active
                      ? "bg-primary/15 text-foreground border border-primary/40"
                      : "border border-transparent text-muted hover:text-foreground"
                  )}
                >
                  <div className="font-semibold">{t.label}</div>
                  <div className="text-xs opacity-80">{t.sub}</div>
                </button>
              );
            })}
          </div>

          <div
            role="tablist"
            aria-label="Quiz category"
            className="flex flex-wrap gap-1 rounded-lg bg-surface p-1"
          >
            {tabs.map((t) => {
              const active = t.value === category;
              return (
                <button
                  key={t.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => pickCategory(t.value)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-surface-light text-foreground"
                      : "text-muted hover:text-foreground"
                  )}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <Card>
            <LeaderboardTable entries={entries} isLoading={isLoading} emptyHint={activeMode.label} />
          </Card>

          {totalPages > 1 && (
            <div className="flex gap-3 justify-center">
              <Button variant="outline" size="sm" onClick={prevPage} disabled={!hasPrev}>
                Previous
              </Button>
              <Button variant="outline" size="sm" onClick={nextPage} disabled={!hasNext}>
                Next
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
