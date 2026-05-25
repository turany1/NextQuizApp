"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/organisms/Navbar/Navbar";
import { QuizHeader } from "@/components/organisms/QuizHeader/QuizHeader";
import { QuestionCard } from "@/components/organisms/QuestionCard/QuestionCard";
import { ResultScreen } from "@/components/organisms/ResultScreen/ResultScreen";
import { Spinner } from "@/components/atoms/Spinner/Spinner";
import { WagerSelector } from "@/components/molecules/WagerSelector/WagerSelector";
import { trpc } from "@/lib/trpc";
import { getScoreLabel } from "@/lib/utils";
import type { QuestionDto, SessionMode, Wager } from "@modernjs/shared";

const WAGER_BASE_POINTS = 10;

type QuizStatus = "loading" | "question" | "answering" | "complete";

interface StoredSession {
  questions: QuestionDto[];
  mode: SessionMode;
  bankPoints: number;
}

export function QuizView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session");

  const [status, setStatus] = useState<QuizStatus>("loading");
  const [questions, setQuestions] = useState<QuestionDto[]>([]);
  const [mode, setMode] = useState<SessionMode>("classic");
  const [bank, setBank] = useState(0);
  const [lastDelta, setLastDelta] = useState<number | null>(null);
  const [wager, setWager] = useState<Wager>(1);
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
    if (!stored) {
      router.push("/");
      return;
    }
    const parsed: StoredSession | QuestionDto[] = JSON.parse(stored);
    if (Array.isArray(parsed)) {
      setQuestions(parsed);
      setMode("classic");
      setBank(0);
    } else {
      setQuestions(parsed.questions);
      setMode(parsed.mode);
      setBank(parsed.bankPoints);
    }
    setStatus("question");
  }, [sessionId, router]);

  const progress = questions.length > 0 ? (currentIndex / questions.length) * 100 : 0;
  const currentQuestion = questions[currentIndex] ?? null;
  const isWagerMode = mode === "wager";

  const handleSelect = useCallback(
    async (answerId: string) => {
      if (!sessionId || !currentQuestion || status !== "question") return;

      setStatus("answering");
      setSelectedAnswerId(answerId);

      const result = await submitAnswer.mutateAsync({
        sessionId,
        questionId: currentQuestion.id,
        answerId,
        wager: isWagerMode ? wager : undefined,
      });

      setCorrectAnswerId(result.correctAnswerId);
      if (result.isCorrect) setCorrectCount((c) => c + 1);
      if (isWagerMode) {
        setLastDelta(result.pointsDelta);
        setBank(result.bankPoints);
      }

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
          setWager(1);
          setLastDelta(null);
        }
      }, 1400);
    },
    [sessionId, currentQuestion, status, submitAnswer, questions.length, isWagerMode, wager]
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
      <main className="flex items-center justify-center min-h-[calc(100vh-65px)] px-4 py-8">
        <div className="w-full max-w-xl flex flex-col gap-6">
          {status !== "complete" && (
            <QuizHeader
              title={isWagerMode ? "Wager Quiz" : "Quiz App"}
              currentQuestion={currentIndex + 1}
              totalQuestions={questions.length}
              progress={progress}
              bank={isWagerMode ? bank : undefined}
              lastDelta={lastDelta}
            />
          )}

          {status === "complete" ? (
            <ResultScreen
              mode={mode}
              score={score}
              correctCount={correctCount}
              totalQuestions={questions.length}
              bankPoints={bank}
              label={getScoreLabel(score)}
              onRestart={handleRestart}
            />
          ) : currentQuestion ? (
            <>
              {isWagerMode && (
                <WagerSelector
                  value={wager}
                  bank={bank}
                  basePoints={WAGER_BASE_POINTS}
                  disabled={status !== "question"}
                  onChange={setWager}
                />
              )}
              <QuestionCard
                questionId={currentQuestion.id}
                question={currentQuestion.text}
                answers={currentQuestion.answers}
                selectedId={selectedAnswerId}
                correctId={correctAnswerId}
                onSelect={handleSelect}
              />
            </>
          ) : null}
        </div>
      </main>
    </div>
  );
}
