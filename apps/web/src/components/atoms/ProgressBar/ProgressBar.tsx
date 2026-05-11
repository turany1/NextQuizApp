import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: "primary" | "correct" | "wrong";
  animated?: boolean;
  height?: "sm" | "md";
}

const colorMap = { primary: "bg-primary", correct: "bg-correct", wrong: "bg-wrong" };
const heightMap = { sm: "h-2", md: "h-3" };

export function ProgressBar({
  value,
  max = 100,
  color = "primary",
  animated = true,
  height = "sm",
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className={cn("w-full rounded-full bg-surface-light overflow-hidden", heightMap[height])}>
      <div
        className={cn("h-full rounded-full", colorMap[color], animated && "transition-all duration-[400ms] ease-in-out")}
        style={{ width: `${pct}%` }}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      />
    </div>
  );
}
