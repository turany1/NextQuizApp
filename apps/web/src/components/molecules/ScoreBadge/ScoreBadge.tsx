import { cn } from "@/lib/utils";

interface ScoreBadgeProps {
  score: number;
  size?: "md" | "lg";
}

export function ScoreBadge({ score, size = "lg" }: ScoreBadgeProps) {
  const ringColor = score >= 80 ? "#fafafa" : score >= 50 ? "#a3a3a3" : "#525252";
  const dim = size === "lg" ? 120 : 80;
  const r = (dim - 12) / 2;
  const circumference = 2 * Math.PI * r;
  const dash = (score / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: dim, height: dim }}>
      <svg width={dim} height={dim} className="-rotate-90">
        <circle cx={dim / 2} cy={dim / 2} r={r} fill="none" stroke="#262626" strokeWidth={6} />
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={r}
          fill="none"
          stroke={ringColor}
          strokeWidth={6}
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span
          className={cn("font-bold leading-none", size === "lg" ? "text-3xl" : "text-xl")}
          style={{ color: ringColor }}
        >
          {Math.round(score)}%
        </span>
      </div>
    </div>
  );
}
