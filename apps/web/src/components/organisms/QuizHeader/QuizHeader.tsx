import { Typography } from "@/components/atoms/Typography/Typography";
import { ProgressBar } from "@/components/atoms/ProgressBar/ProgressBar";
import { BankBadge } from "@/components/atoms/BankBadge/BankBadge";

interface QuizHeaderProps {
  title: string;
  currentQuestion: number;
  totalQuestions: number;
  progress: number;
  bank?: number;
  lastDelta?: number | null;
}

export function QuizHeader({
  title,
  currentQuestion,
  totalQuestions,
  progress,
  bank,
  lastDelta,
}: QuizHeaderProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <Typography.Heading as="h1" size="lg" color="primary">
          {title}
        </Typography.Heading>
        {bank != null ? (
          <BankBadge bank={bank} lastDelta={lastDelta} />
        ) : (
          <Typography.Text size="sm" color="muted">
            Question {currentQuestion} of {totalQuestions}
          </Typography.Text>
        )}
      </div>
      {bank != null && (
        <Typography.Text size="sm" color="muted">
          Question {currentQuestion} of {totalQuestions}
        </Typography.Text>
      )}
      <ProgressBar value={progress} animated />
    </div>
  );
}
