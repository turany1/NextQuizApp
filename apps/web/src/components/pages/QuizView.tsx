"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/organisms/Navbar/Navbar";
import { QuizHeader } from "@/components/organisms/QuizHeader/QuizHeader";
import { QuestionCard } from "@/components/organisms/QuestionCard/QuestionCard";
import { ResultScreen } from "@/components/organisms/ResultScreen/ResultScreen";
import { Spinner } from "@/components/atoms/Spinner/Spinner";
import { trpc } from "@/lib/trpc";
import { getScoreLabel } from "@/lib/utils";
import type { QuestionDto } from "@modernjs/shared";

type QuizStatus = "loading" | "question" | "answering" | "complete";

export function QuizView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session");

  const [status, setStatus] = useState<QuizStatus>("loading");
  const [questions, setQuestions] = useState<QuestionDto[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null);
  const [correctAnswerId, setCorrectAnswerId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const submitAnswer = trpc.sessions.submitAnswer.useMutation();

  useEffect(() => {
    if (!sessionId) {
      router.push("/");
      return;
    }
    const stored = sessionStorage.getItem(`quiz_questions_${sessionId}`);
    if (stored) {
      setQuestions(JSON.parse(stored));
      setStatus("question");
    } else {
      router.push("/");
    }
  }, [sessionId, router]);

  const progress = questions.length > 0 ? (currentIndex / questions.length) * 100 : 0;
  const currentQuestion = questions[currentIndex] ?? null;

  const handleSelect = useCallback(
    async (answerId: string) => {
      if (!sessionId || !currentQuestion || status !== "question") return;

      setStatus("answering");
      setSelectedAnswerId(answerId);

      const result = await submitAnswer.mutateAsync({
        sessionId,
        questionId: currentQuestion.id,
        answerId,
      });

      setCorrectAnswerId(result.correctAnswerId);
      if (result.isCorrect) setCorrectCount((c) => c + 1);

      setTimeout(() => {
        if (result.isComplete) {
          const finalScore = (result.currentScore / questions.length) * 100;
          setScore(finalScore);
          setStatus("complete");
        } else {
          setStatus("question");
          setCurrentIndex((i) => i + 1);
          setSelectedAnswerId(null);
          setCorrectAnswerId(null);
        }
      }, 1200);
    },
    [sessionId, currentQuestion, status, submitAnswer, questions.length]
  );

  function handleRestart() {
    if (sessionId) sessionStorage.removeItem(`quiz_questions_${sessionId}`);
    router.push("/");
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="flex items-center justify-center min-h-[calc(100vh-65px)] px-4">
        <div className="w-full max-w-xl flex flex-col gap-6">
          {status !== "complete" && (
            <QuizHeader
              title="Quiz App"
              currentQuestion={currentIndex + 1}
              totalQuestions={questions.length}
              progress={progress}
            />
          )}

          {status === "complete" ? (
            <ResultScreen
              score={score}
              correctCount={correctCount}
              totalQuestions={questions.length}
              label={getScoreLabel(score)}
              onRestart={handleRestart}
            />
          ) : currentQuestion ? (
            <QuestionCard
              questionId={currentQuestion.id}
              question={currentQuestion.text}
              answers={currentQuestion.answers}
              selectedId={selectedAnswerId}
              correctId={correctAnswerId}
              onSelect={handleSelect}
            />
          ) : null}
        </div>
      </main>
    </div>
  );
}
