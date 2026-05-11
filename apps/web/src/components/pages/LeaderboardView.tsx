"use client";

import { useState } from "react";
import { Navbar } from "@/components/organisms/Navbar/Navbar";
import { Typography } from "@/components/atoms/Typography/Typography";
import { LeaderboardTable } from "@/components/organisms/LeaderboardTable/LeaderboardTable";
import { Button } from "@/components/atoms/Button/Button";
import { useLeaderboard, type LeaderboardCategory } from "@/hooks/useLeaderboard";
import { Card } from "@/components/atoms/Card/Card";
import { cn } from "@/lib/utils";

const tabs: { value: LeaderboardCategory; label: string }[] = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "css", label: "CSS" },
  { value: "html", label: "HTML" },
  { value: "general", label: "General Web" },
];

export function LeaderboardView() {
  const [category, setCategory] = useState<LeaderboardCategory>("javascript");
  const { entries, isLoading, totalPages, currentPage, nextPage, prevPage, resetPage, hasNext, hasPrev } =
    useLeaderboard(category);

  function pickCategory(c: LeaderboardCategory) {
    if (c === category) return;
    setCategory(c);
    resetPage();
  }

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
            <LeaderboardTable entries={entries} isLoading={isLoading} />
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
