import { Typography } from "@/components/atoms/Typography/Typography";
import { ProgressBar } from "@/components/atoms/ProgressBar/ProgressBar";

interface QuizHeaderProps {
  title: string;
  currentQuestion: number;
  totalQuestions: number;
  progress: number;
}

export function QuizHeader({ title, currentQuestion, totalQuestions, progress }: QuizHeaderProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Typography.Heading as="h1" size="lg" color="primary">{title}</Typography.Heading>
        <Typography.Text size="sm" color="muted">
          Question {currentQuestion} of {totalQuestions}
        </Typography.Text>
      </div>
      <ProgressBar value={progress} animated />
    </div>
  );
}
