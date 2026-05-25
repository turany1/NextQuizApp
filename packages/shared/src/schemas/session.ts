import { z } from "zod";
import { QuestionDtoSchema } from "./question.js";

export const SessionModeSchema = z.enum(["classic", "wager"]);
export type SessionMode = z.infer<typeof SessionModeSchema>;

export const WagerSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type Wager = z.infer<typeof WagerSchema>;

export const WAGER_BASE_POINTS = 10;
export const WAGER_STARTING_BANK = 100;

export const CreateSessionInputSchema = z.object({
  playerName: z.string().max(100).optional(),
  category: z.enum(["javascript", "typescript", "css", "html", "general"]).optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).optional(),
  questionCount: z.number().int().min(1).max(20).default(5),
  mode: SessionModeSchema.default("classic"),
});

export const SubmitAnswerInputSchema = z.object({
  sessionId: z.string().uuid(),
  questionId: z.string().uuid(),
  answerId: z.string().uuid(),
  wager: WagerSchema.optional(),
});

export const AnswerResultSchema = z.object({
  isCorrect: z.boolean(),
  correctAnswerId: z.string().uuid(),
  currentScore: z.number(),
  questionsAnswered: z.number(),
  isComplete: z.boolean(),
  pointsDelta: z.number().nullable(),
  bankPoints: z.number(),
});

export const ScoreLabel = z.enum(["Excellent!", "Good effort!", "Keep practicing!"]);

export const SessionResultSchema = z.object({
  sessionId: z.string().uuid(),
  playerName: z.string().nullable(),
  mode: SessionModeSchema,
  score: z.number(),
  correctCount: z.number(),
  totalQuestions: z.number(),
  bankPoints: z.number(),
  label: ScoreLabel,
  completedAt: z.string(),
  answers: z.array(
    z.object({
      question: z.string(),
      selectedAnswer: z.string(),
      correctAnswer: z.string(),
      isCorrect: z.boolean(),
      wager: z.number().nullable(),
      pointsDelta: z.number().nullable(),
    })
  ),
});

export const CreateSessionResultSchema = z.object({
  sessionId: z.string().uuid(),
  questions: z.array(QuestionDtoSchema),
  startedAt: z.string(),
  mode: SessionModeSchema,
  bankPoints: z.number(),
});

export type CreateSessionInput = z.infer<typeof CreateSessionInputSchema>;
export type SubmitAnswerInput = z.infer<typeof SubmitAnswerInputSchema>;
export type AnswerResult = z.infer<typeof AnswerResultSchema>;
export type SessionResult = z.infer<typeof SessionResultSchema>;
export type CreateSessionResult = z.infer<typeof CreateSessionResultSchema>;
export type ScoreLabel = z.infer<typeof ScoreLabel>;
