import { z } from "zod";
import { CategorySlugSchema } from "./question.js";
import { SessionModeSchema } from "./session.js";

export const PaginationInputSchema = z.object({
  limit: z.number().int().min(1).max(50).default(10),
  offset: z.number().int().min(0).default(0),
});

export const LeaderboardInputSchema = PaginationInputSchema.extend({
  category: CategorySlugSchema.optional(),
  mode: SessionModeSchema.default("classic"),
});

export const LeaderboardEntrySchema = z.object({
  rank: z.number(),
  playerName: z.string(),
  score: z.number(),
  bankPoints: z.number(),
  mode: SessionModeSchema,
  completedAt: z.string(),
});

export const LeaderboardResponseSchema = z.object({
  data: z.array(LeaderboardEntrySchema),
  total: z.number(),
});

export type PaginationInput = z.infer<typeof PaginationInputSchema>;
export type LeaderboardInput = z.infer<typeof LeaderboardInputSchema>;
export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;
export type LeaderboardResponse = z.infer<typeof LeaderboardResponseSchema>;
