import { z } from "zod";
import { QuestionDtoSchema } from "./question.js";

export const CreateSessionInputSchema = z.object({
  playerName: z.string().max(100).optional(),
  category: z.enum(["javascript", "typescript", "css", "html", "general"]).optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).optional(),
  questionCount: z.number().int().min(1).max(20).default(5),
});

export const SubmitAnswerInputSchema = z.object({
  sessionId: z.string().uuid(),
  questionId: z.string().uuid(),
  answerId: z.string().uuid(),
});

export const AnswerResultSchema = z.object({
  isCorrect: z.boolean(),
  correctAnswerId: z.string().uuid(),
  currentScore: z.number(),
  questionsAnswered: z.number(),
  isComplete: z.boolean(),
});

export const ScoreLabel = z.enum(["Excellent!", "Good effort!", "Keep practicing!"]);

export const SessionResultSchema = z.object({
  sessionId: z.string().uuid(),
  playerName: z.string().nullable(),
  score: z.number(),
  correctCount: z.number(),
  totalQuestions: z.number(),
  label: ScoreLabel,
  completedAt: z.string(),
  answers: z.array(
    z.object({
      question: z.string(),
      selectedAnswer: z.string(),
      correctAnswer: z.string(),
      isCorrect: z.boolean(),
    })
  ),
});

export const CreateSessionResultSchema = z.object({
  sessionId: z.string().uuid(),
  questions: z.array(QuestionDtoSchema),
  startedAt: z.string(),
});

export type CreateSessionInput = z.infer<typeof CreateSessionInputSchema>;
export type SubmitAnswerInput = z.infer<typeof SubmitAnswerInputSchema>;
export type AnswerResult = z.infer<typeof AnswerResultSchema>;
export type SessionResult = z.infer<typeof SessionResultSchema>;
export type CreateSessionResult = z.infer<typeof CreateSessionResultSchema>;
export type ScoreLabel = z.infer<typeof ScoreLabel>;
