import { z } from "zod";
import { and, count, eq } from "drizzle-orm";
import { questions, answers } from "@modernjs/db";
import { CreateQuestionsBatchInputSchema, ListQuestionsInputSchema } from "@modernjs/shared";
import { router, publicProcedure } from "../trpc.js";

export const questionsRouter = router({
  list: publicProcedure.input(ListQuestionsInputSchema).query(async ({ ctx, input }) => {
    const { limit, offset, category, difficulty } = input;

    const conditions = [];
    if (category) conditions.push(eq(questions.category, category));
    if (difficulty) conditions.push(eq(questions.difficulty, difficulty));

    const rows = await ctx.db.query.questions.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      limit,
      offset,
      with: { answers: { orderBy: (a, { asc }) => [asc(a.order)] } },
    });

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const [{ total }] = await ctx.db
      .select({ total: count() })
      .from(questions)
      .where(whereClause);

    return {
      data: rows.map((q) => ({
        id: q.id,
        text: q.text,
        category: q.category,
        difficulty: q.difficulty,
        answers: q.answers.map((a) => ({ id: a.id, text: a.text, order: a.order })),
      })),
      total,
      limit,
      offset,
    };
  }),

  categories: publicProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({ category: questions.category, count: count() })
      .from(questions)
      .groupBy(questions.category);

    return rows
      .map((r) => ({ category: r.category, count: Number(r.count) }))
      .sort((a, b) => a.category.localeCompare(b.category));
  }),

  createBatch: publicProcedure
    .input(CreateQuestionsBatchInputSchema)
    .mutation(async ({ ctx, input }) => {
      const insertedIds: string[] = [];

      await ctx.db.transaction(async (tx) => {
        for (const q of input.questions) {
          const [row] = await tx
            .insert(questions)
            .values({
              text: q.text,
              category: q.category,
              difficulty: q.difficulty,
            })
            .returning({ id: questions.id });

          await tx.insert(answers).values(
            q.answers.map((text, i) => ({
              questionId: row.id,
              text,
              isCorrect: i === q.correctIndex,
              order: i,
            }))
          );

          insertedIds.push(row.id);
        }
      });

      return { insertedCount: insertedIds.length, ids: insertedIds };
    }),

  byId: publicProcedure.input(z.object({ id: z.string().uuid() })).query(async ({ ctx, input }) => {
    const question = await ctx.db.query.questions.findFirst({
      where: eq(questions.id, input.id),
      with: { answers: { orderBy: (a, { asc }) => [asc(a.order)] } },
    });

    if (!question) throw new Error("Question not found");

    return {
      id: question.id,
      text: question.text,
      category: question.category,
      difficulty: question.difficulty,
      answers: question.answers.map((a) => ({ id: a.id, text: a.text, order: a.order })),
    };
  }),
});
