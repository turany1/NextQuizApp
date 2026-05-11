import { Card } from "@/components/atoms/Card/Card";
import { Typography } from "@/components/atoms/Typography/Typography";
import { Button } from "@/components/atoms/Button/Button";
import { ScoreBadge } from "@/components/molecules/ScoreBadge/ScoreBadge";
import { Icon } from "@/components/atoms/Icon/Icon";

interface ResultScreenProps {
  score: number;
  correctCount: number;
  totalQuestions: number;
  label: "Excellent!" | "Good effort!" | "Keep practicing!";
  onRestart: () => void;
}

export function ResultScreen({ score, correctCount, totalQuestions, label, onRestart }: ResultScreenProps) {
  return (
    <Card variant="elevated" padding="lg">
      <div className="flex flex-col items-center gap-6 text-center">
        <ScoreBadge score={score} size="lg" />
        <div className="flex flex-col gap-2">
          <Typography.Heading as="h2" size="lg">{label}</Typography.Heading>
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
