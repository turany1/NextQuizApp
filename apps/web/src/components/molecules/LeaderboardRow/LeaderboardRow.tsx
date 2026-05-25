import { Icon } from "@/components/atoms/Icon/Icon";
import { Typography } from "@/components/atoms/Typography/Typography";
import { cn } from "@/lib/utils";
import type { SessionMode } from "@modernjs/shared";

interface LeaderboardRowProps {
  rank: number;
  playerName: string;
  score: number;
  bankPoints: number;
  mode: SessionMode;
  completedAt: string;
}

const medalColors = ["text-foreground", "text-muted", "text-muted/60"];

export function LeaderboardRow({ rank, playerName, score, bankPoints, mode, completedAt }: LeaderboardRowProps) {
  const isTop3 = rank <= 3;
  const date = new Date(completedAt).toLocaleDateString();
  const isWager = mode === "wager";

  return (
    <div className={cn("flex items-center gap-4 p-3 rounded-lg", isTop3 && "bg-surface-light")}>
      <div className={cn("w-8 text-center font-bold", isTop3 ? medalColors[rank - 1] : "text-muted")}>
        {isTop3 ? <Icon name="trophy" size={18} className={medalColors[rank - 1]} /> : rank}
      </div>
      <div className="flex-1">
        <Typography.Text weight="medium">{playerName}</Typography.Text>
        <Typography.Text size="xs" color="muted">{date}</Typography.Text>
      </div>
      {isWager ? (
        <div className="flex flex-col items-end">
          <div className="font-bold text-lg text-primary tabular-nums">{bankPoints}</div>
          <Typography.Text size="xs" color="muted">
            {Math.round(score)}% acc
          </Typography.Text>
        </div>
      ) : (
        <div
          className={cn(
            "font-bold text-lg",
            score >= 80 ? "text-foreground" : score >= 50 ? "text-muted" : "text-wrong"
          )}
        >
          {Math.round(score)}%
        </div>
      )}
    </div>
  );
}
