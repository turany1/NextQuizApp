import { z } from "zod";

export const CategorySlugSchema = z
  .string()
  .trim()
  .min(1, "Category cannot be empty")
  .max(40, "Category must be at most 40 characters")
  .regex(/^[a-z0-9][a-z0-9-]*$/, "Category must be lowercase letters, digits, and dashes only");

export function slugifyCategory(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export const ListQuestionsInputSchema = z.object({
  category: CategorySlugSchema.optional(),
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
  category: CategorySlugSchema,
  difficulty: z.enum(["easy", "medium", "hard"]),
  answers: z.array(AnswerDtoSchema),
});

export const DifficultyEnum = z.enum(["easy", "medium", "hard"]);

export const CreateQuestionInputSchema = z
  .object({
    text: z.string().trim().min(3, "Question must be at least 3 characters"),
    answers: z
      .array(z.string().trim().min(1, "Answer cannot be empty"))
      .min(2, "Provide at least 2 answers")
      .max(8, "At most 8 answers"),
    correctIndex: z.number().int().nonnegative(),
    category: CategorySlugSchema.default("general"),
    difficulty: DifficultyEnum.default("easy"),
  })
  .refine((q) => q.correctIndex < q.answers.length, {
    message: "correctIndex must point to one of the answers",
    path: ["correctIndex"],
  });

export const CreateQuestionsBatchInputSchema = z.object({
  questions: z.array(CreateQuestionInputSchema).min(1).max(50),
});

export type ListQuestionsInput = z.infer<typeof ListQuestionsInputSchema>;
export type AnswerDto = z.infer<typeof AnswerDtoSchema>;
export type QuestionDto = z.infer<typeof QuestionDtoSchema>;
export type CreateQuestionInput = z.infer<typeof CreateQuestionInputSchema>;
export type CreateQuestionsBatchInput = z.infer<typeof CreateQuestionsBatchInputSchema>;
