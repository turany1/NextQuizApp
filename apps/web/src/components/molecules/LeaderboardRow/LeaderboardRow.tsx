import { Icon } from "@/components/atoms/Icon/Icon";
import { Typography } from "@/components/atoms/Typography/Typography";
import { cn } from "@/lib/utils";

interface LeaderboardRowProps {
  rank: number;
  playerName: string;
  score: number;
  completedAt: string;
}

const medalColors = ["text-foreground", "text-muted", "text-muted/60"];

export function LeaderboardRow({ rank, playerName, score, completedAt }: LeaderboardRowProps) {
  const isTop3 = rank <= 3;
  const date = new Date(completedAt).toLocaleDateString();

  return (
    <div className={cn("flex items-center gap-4 p-3 rounded-lg", isTop3 && "bg-surface-light")}>
      <div className={cn("w-8 text-center font-bold", isTop3 ? medalColors[rank - 1] : "text-muted")}>
        {isTop3 ? <Icon name="trophy" size={18} className={medalColors[rank - 1]} /> : rank}
      </div>
      <div className="flex-1">
        <Typography.Text weight="medium">{playerName}</Typography.Text>
        <Typography.Text size="xs" color="muted">{date}</Typography.Text>
      </div>
      <div
        className={cn(
          "font-bold text-lg",
          score >= 80 ? "text-foreground" : score >= 50 ? "text-muted" : "text-wrong"
        )}
      >
        {Math.round(score)}%
      </div>
    </div>
  );
}
