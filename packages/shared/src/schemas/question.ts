import { z } from "zod";

export const ListQuestionsInputSchema = z.object({
  category: z.enum(["javascript", "typescript", "css", "html", "general"]).optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).optional(),
  limit: z.number().int().min(1).max(50).default(5),
  offset: z.number().int().min(0).default(0),
});

export const AnswerDtoSchema = z.object({
  id: z.string().uuid(),
  text: z.string(),
  order: z.number(),
});

export const QuestionDtoSchema = z.object({
  id: z.string().uuid(),
  text: z.string(),
  category: z.enum(["javascript", "typescript", "css", "html", "general"]),
  difficulty: z.enum(["easy", "medium", "hard"]),
  answers: z.array(AnswerDtoSchema),
});

export type ListQuestionsInput = z.infer<typeof ListQuestionsInputSchema>;
export type AnswerDto = z.infer<typeof AnswerDtoSchema>;
export type QuestionDto = z.infer<typeof QuestionDtoSchema>;
