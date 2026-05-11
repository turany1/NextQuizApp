"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Card } from "@/components/atoms/Card/Card";
import { Typography } from "@/components/atoms/Typography/Typography";
import { QuizOption } from "@/components/molecules/QuizOption/QuizOption";

interface Answer {
  id: string;
  text: string;
}

type OptionState = "idle" | "selected" | "correct" | "wrong" | "disabled";

interface QuestionCardProps {
  questionId: string;
  question: string;
  answers: Answer[];
  selectedId: string | null;
  correctId: string | null;
  onSelect: (answerId: string) => void;
}

export function QuestionCard({
  questionId,
  question,
  answers,
  selectedId,
  correctId,
  onSelect,
}: QuestionCardProps) {
  function getState(answerId: string): OptionState {
    if (correctId) {
      if (answerId === correctId) return "correct";
      if (answerId === selectedId) return "wrong";
      return "disabled";
    }
    if (selectedId) return answerId === selectedId ? "selected" : "disabled";
    return "idle";
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={questionId}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.25 }}
      >
        <Card>
          <div className="flex flex-col gap-5">
            <Typography.Text size="lg" weight="semibold">{question}</Typography.Text>
            <div className="flex flex-col gap-2">
              {answers.map((answer, i) => (
                <QuizOption
                  key={answer.id}
                  id={answer.id}
                  text={answer.text}
                  state={getState(answer.id)}
                  index={i}
                  onSelect={onSelect}
                />
              ))}
            </div>
          </div>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
