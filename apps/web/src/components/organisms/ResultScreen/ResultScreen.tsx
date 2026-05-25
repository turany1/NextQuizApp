import { Card } from "@/components/atoms/Card/Card";
import { Typography } from "@/components/atoms/Typography/Typography";
import { Button } from "@/components/atoms/Button/Button";
import { Badge } from "@/components/atoms/Badge/Badge";
import { ScoreBadge } from "@/components/molecules/ScoreBadge/ScoreBadge";
import { Icon } from "@/components/atoms/Icon/Icon";
import type { SessionMode } from "@modernjs/shared";

interface ResultScreenProps {
  mode: SessionMode;
  score: number;
  correctCount: number;
  totalQuestions: number;
  bankPoints: number;
  label: "Excellent!" | "Good effort!" | "Keep practicing!";
  onRestart: () => void;
}

function getWagerLabel(bank: number): { headline: string; tone: "good" | "neutral" | "bad" } {
  if (bank >= 200) return { headline: "Confident & correct.", tone: "good" };
  if (bank >= 100) return { headline: "Steady hand.", tone: "neutral" };
  if (bank > 0) return { headline: "Survived with a few bruises.", tone: "neutral" };
  return { headline: "Wiped out — the house wins.", tone: "bad" };
}

export function ResultScreen({
  mode,
  score,
  correctCount,
  totalQuestions,
  bankPoints,
  label,
  onRestart,
}: ResultScreenProps) {
  if (mode === "wager") {
    const wagerLabel = getWagerLabel(bankPoints);
    const toneColor =
      wagerLabel.tone === "good" ? "text-correct" : wagerLabel.tone === "bad" ? "text-wrong" : "text-foreground";
    return (
      <Card variant="elevated" padding="lg">
        <div className="flex flex-col items-center gap-6 text-center">
          <Badge variant="primary" size="sm">
            Confidence Wager Mode
          </Badge>

          <div className="flex flex-col items-center gap-1">
            <Typography.Text size="sm" color="muted" weight="medium">
              Final bank
            </Typography.Text>
            <div className={`text-6xl font-bold tabular-nums ${toneColor}`}>{bankPoints}</div>
            <Typography.Text size="sm" color="muted">
              points
            </Typography.Text>
          </div>

          <div className="flex flex-col gap-1">
            <Typography.Heading as="h2" size="lg">
              {wagerLabel.headline}
            </Typography.Heading>
            <Typography.Text color="muted">
              {correctCount} of {totalQuestions} correct ({Math.round(score)}%)
            </Typography.Text>
          </div>

          <Button variant="primary" size="lg" onClick={onRestart}>
            <Icon name="refresh" size={16} />
            Play Again
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card variant="elevated" padding="lg">
      <div className="flex flex-col items-center gap-6 text-center">
        <ScoreBadge score={score} size="lg" />
        <div className="flex flex-col gap-2">
          <Typography.Heading as="h2" size="lg">
            {label}
          </Typography.Heading>
          <Typography.Text color="muted">
            You scored {correctCount} out of {totalQuestions}
          </Typography.Text>
        </div>
        <Button variant="primary" size="lg" onClick={onRestart}>
          <Icon name="refresh" size={16} />
          Play Again
        </Button>
      </div>
    </Card>
  );
}
