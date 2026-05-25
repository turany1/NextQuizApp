import { LeaderboardRow } from "@/components/molecules/LeaderboardRow/LeaderboardRow";
import { Spinner } from "@/components/atoms/Spinner/Spinner";
import { Typography } from "@/components/atoms/Typography/Typography";
import type { LeaderboardEntry } from "@modernjs/shared";

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  isLoading: boolean;
  emptyHint?: string;
}

export function LeaderboardTable({ entries, isLoading, emptyHint }: LeaderboardTableProps) {
  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="py-12 text-center">
        <Typography.Text color="muted">
          {emptyHint
            ? `No ${emptyHint} entries yet. Be the first to play!`
            : "No entries yet. Be the first to complete the quiz!"}
        </Typography.Text>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {entries.map((entry) => (
        <LeaderboardRow key={`${entry.rank}-${entry.completedAt}`} {...entry} />
      ))}
    </div>
  );
}
