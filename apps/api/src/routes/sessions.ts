import { Hono } from "hono";
import { eq, and, inArray } from "drizzle-orm";
import { db, questions, answers, quizSessions, sessionAnswers } from "@modernjs/db";
import { CreateSessionInputSchema, SubmitAnswerInputSchema } from "@modernjs/shared";

export const sessionsRoute = new Hono();

function getLabel(pct: number) {
  if (pct >= 80) return "Excellent!";
  if (pct >= 50) return "Good effort!";
  return "Keep practicing!";
}

sessionsRoute.post("/", async (c) => {
  const body = await c.req.json();
  const parsed = CreateSessionInputSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "Invalid input", code: "VALIDATION_ERROR" }, 400);

  const { playerName, category, difficulty, questionCount } = parsed.data;

  const conditions = [];
  if (category) conditions.push(eq(questions.category, category));
  if (difficulty) conditions.push(eq(questions.difficulty, difficulty));

  const allQuestions = await db.query.questions.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    with: { answers: { orderBy: (a, { asc }) => [asc(a.order)] } },
  });

  const shuffled = allQuestions.sort(() => Math.random() - 0.5).slice(0, questionCount);

  const [session] = await db
    .insert(quizSessions)
    .values({ playerName: playerName ?? null, totalQuestions: shuffled.length })
    .returning();

  return c.json(
    {
      sessionId: session.id,
      questions: shuffled.map((q) => ({
        id: q.id,
        text: q.text,
        category: q.category,
        difficulty: q.difficulty,
        answers: q.answers.map((a) => ({ id: a.id, text: a.text, order: a.order })),
      })),
      startedAt: session.startedAt.toISOString(),
    },
    201
  );
});

sessionsRoute.get("/:id", async (c) => {
  const id = c.req.param("id");
  const session = await db.query.quizSessions.findFirst({ where: eq(quizSessions.id, id) });
  if (!session) return c.json({ error: "Not found", code: "NOT_FOUND" }, 404);
  return c.json(session);
});

sessionsRoute.post("/:id/answers", async (c) => {
  const sessionId = c.req.param("id");
  const body = await c.req.json();
  const parsed = SubmitAnswerInputSchema.omit({ sessionId: true }).safeParse(body);
  if (!parsed.success) return c.json({ error: "Invalid input", code: "VALIDATION_ERROR" }, 400);

  const { questionId, answerId } = parsed.data;

  const session = await db.query.quizSessions.findFirst({ where: eq(quizSessions.id, sessionId) });
  if (!session) return c.json({ error: "Not found", code: "NOT_FOUND" }, 404);
  if (session.status !== "in_progress")
    return c.json({ error: "Session is not in progress", code: "INVALID_STATE" }, 400);

  const answer = await db.query.answers.findFirst({
    where: and(eq(answers.id, answerId), eq(answers.questionId, questionId)),
  });
  if (!answer) return c.json({ error: "Answer not found", code: "NOT_FOUND" }, 404);

  const correctAnswer = await db.query.answers.findFirst({
    where: and(eq(answers.questionId, questionId), eq(answers.isCorrect, true)),
  });

  const isCorrect = answer.isCorrect;

  await db.insert(sessionAnswers).values({ sessionId, questionId, answerId, isCorrect });

  const newCorrectCount = session.correctCount + (isCorrect ? 1 : 0);
  const existingAnswers = await db.query.sessionAnswers.findMany({
    where: eq(sessionAnswers.sessionId, sessionId),
  });
  const questionsAnswered = existingAnswers.length;
  const isComplete = questionsAnswered >= session.totalQuestions;

  if (isComplete) {
    const score = (newCorrectCount / session.totalQuestions) * 100;
    await db
      .update(quizSessions)
      .set({ correctCount: newCorrectCount, status: "completed", score: score.toFixed(2), completedAt: new Date() })
      .where(eq(quizSessions.id, sessionId));
  } else {
    await db.update(quizSessions).set({ correctCount: newCorrectCount }).where(eq(quizSessions.id, sessionId));
  }

  return c.json({ isCorrect, correctAnswerId: correctAnswer!.id, currentScore: newCorrectCount, questionsAnswered, isComplete });
});

sessionsRoute.get("/:id/results", async (c) => {
  const id = c.req.param("id");
  const session = await db.query.quizSessions.findFirst({ where: eq(quizSessions.id, id) });
  if (!session) return c.json({ error: "Not found", code: "NOT_FOUND" }, 404);
  if (session.status !== "completed")
    return c.json({ error: "Session not completed", code: "INVALID_STATE" }, 400);

  const answerRows = await db.query.sessionAnswers.findMany({
    where: eq(sessionAnswers.sessionId, id),
  });

  const questionIds = answerRows.map((a) => a.questionId);
  const questionRows = await db.query.questions.findMany({
    where: inArray(questions.id, questionIds),
    with: { answers: true },
  });

  const qMap = new Map(questionRows.map((q) => [q.id, q]));
  const answerDetails = answerRows.map((sa) => {
    const q = qMap.get(sa.questionId)!;
    const selected = q.answers.find((a) => a.id === sa.answerId)!;
    const correct = q.answers.find((a) => a.isCorrect)!;
    return { question: q.text, selectedAnswer: selected.text, correctAnswer: correct.text, isCorrect: sa.isCorrect };
  });

  const score = parseFloat(session.score ?? "0");
  return c.json({
    sessionId: session.id,
    playerName: session.playerName,
    score,
    correctCount: session.correctCount,
    totalQuestions: session.totalQuestions,
    label: getLabel(score),
    completedAt: session.completedAt!.toISOString(),
    answers: answerDetails,
  });
});
