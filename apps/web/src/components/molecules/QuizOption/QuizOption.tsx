import { memo } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/atoms/Badge/Badge";

type OptionState = "idle" | "selected" | "correct" | "wrong" | "disabled";

interface QuizOptionProps {
  id: string;
  text: string;
  state: OptionState;
  index: number;
  onSelect: (id: string) => void;
}

const labels = ["A", "B", "C", "D"];

const stateStyles: Record<OptionState, string> = {
  idle: "border border-surface-light hover:border-primary text-foreground bg-transparent cursor-pointer",
  selected: "border-2 border-selected bg-selected/20 text-foreground cursor-default",
  correct: "border-2 border-correct bg-correct/15 text-foreground cursor-default",
  wrong: "border-2 border-wrong bg-wrong/25 text-foreground cursor-default",
  disabled: "border border-surface-light text-muted bg-transparent cursor-not-allowed opacity-60",
};

function QuizOptionImpl({ id, text, state, index, onSelect }: QuizOptionProps) {
  const isClickable = state === "idle";

  return (
    <button
      type="button"
      onClick={isClickable ? () => onSelect(id) : undefined}
      disabled={!isClickable}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors",
        stateStyles[state]
      )}
    >
      <Badge
        variant={state === "correct" ? "success" : state === "wrong" ? "error" : "outline"}
        size="sm"
        className="shrink-0 w-6 h-6 flex items-center justify-center p-0"
      >
        {labels[index]}
      </Badge>
      <span className="text-sm">{text}</span>
    </button>
  );
}

export const QuizOption = memo(QuizOptionImpl);
