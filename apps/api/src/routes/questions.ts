import { Hono } from "hono";
import { eq, and } from "drizzle-orm";
import { db, questions, answers } from "@modernjs/db";

export const questionsRoute = new Hono();

questionsRoute.get("/", async (c) => {
  const category = c.req.query("category") as string | undefined;
  const difficulty = c.req.query("difficulty") as string | undefined;
  const limit = Math.min(parseInt(c.req.query("limit") ?? "5"), 50);
  const offset = parseInt(c.req.query("offset") ?? "0");

  const conditions = [];
  if (category) conditions.push(eq(questions.category, category as any));
  if (difficulty) conditions.push(eq(questions.difficulty, difficulty as any));

  const rows = await db.query.questions.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    limit,
    offset,
    with: { answers: { orderBy: (a, { asc }) => [asc(a.order)] } },
  });

  const total = await db.$count(questions, conditions.length > 0 ? and(...conditions) : undefined);

  return c.json({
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
  });
});

questionsRoute.get("/:id", async (c) => {
  const id = c.req.param("id");
  const question = await db.query.questions.findFirst({
    where: eq(questions.id, id),
    with: { answers: { orderBy: (a, { asc }) => [asc(a.order)] } },
  });

  if (!question) return c.json({ error: "Not found", code: "NOT_FOUND" }, 404);

  return c.json({
    id: question.id,
    text: question.text,
    category: question.category,
    difficulty: question.difficulty,
    answers: question.answers.map((a) => ({ id: a.id, text: a.text, order: a.order })),
  });
});
