import { z } from "zod";
import { eq, and, inArray } from "drizzle-orm";
import { questions, answers, quizSessions, sessionAnswers } from "@modernjs/db";
import {
  CreateSessionInputSchema,
  SubmitAnswerInputSchema,
  WAGER_BASE_POINTS,
  WAGER_STARTING_BANK,
} from "@modernjs/shared";
import { router, publicProcedure } from "../trpc.js";

function getLabel(pct: number): "Excellent!" | "Good effort!" | "Keep practicing!" {
  if (pct >= 80) return "Excellent!";
  if (pct >= 50) return "Good effort!";
  return "Keep practicing!";
}

export const sessionsRouter = router({
  create: publicProcedure.input(CreateSessionInputSchema).mutation(async ({ ctx, input }) => {
    const { playerName, category, difficulty, questionCount, mode } = input;

    const conditions = [];
    if (category) conditions.push(eq(questions.category, category));
    if (difficulty) conditions.push(eq(questions.difficulty, difficulty));

    const allQuestions = await ctx.db.query.questions.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      with: { answers: { orderBy: (a, { asc }) => [asc(a.order)] } },
    });

    const shuffled = allQuestions.sort(() => Math.random() - 0.5).slice(0, questionCount);

    const startingBank = mode === "wager" ? WAGER_STARTING_BANK : 0;

    const [session] = await ctx.db
      .insert(quizSessions)
      .values({
        playerName: playerName ?? null,
        category: category ?? null,
        mode,
        bankPoints: startingBank,
        totalQuestions: shuffled.length,
      })
      .returning();

    return {
      sessionId: session.id,
      mode: session.mode,
      bankPoints: session.bankPoints,
      questions: shuffled.map((q) => ({
        id: q.id,
        text: q.text,
        category: q.category,
        difficulty: q.difficulty,
        answers: q.answers.map((a) => ({ id: a.id, text: a.text, order: a.order })),
      })),
      startedAt: session.startedAt.toISOString(),
    };
  }),

  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const session = await ctx.db.query.quizSessions.findFirst({
        where: eq(quizSessions.id, input.id),
      });
      if (!session) throw new Error("Session not found");
      return session;
    }),

  submitAnswer: publicProcedure
    .input(SubmitAnswerInputSchema)
    .mutation(async ({ ctx, input }) => {
      const { sessionId, questionId, answerId, wager } = input;

      const session = await ctx.db.query.quizSessions.findFirst({
        where: eq(quizSessions.id, sessionId),
      });
      if (!session) throw new Error("Session not found");
      if (session.status !== "in_progress") throw new Error("Session is not in progress");

      const answer = await ctx.db.query.answers.findFirst({
        where: and(eq(answers.id, answerId), eq(answers.questionId, questionId)),
      });
      if (!answer) throw new Error("Answer not found");

      const isCorrect = answer.isCorrect;

      const correctAnswer = await ctx.db.query.answers.findFirst({
        where: and(eq(answers.questionId, questionId), eq(answers.isCorrect, true)),
      });

      const isWagerMode = session.mode === "wager";
      const effectiveWager = isWagerMode ? (wager ?? 1) : null;
      const pointsDelta = isWagerMode
        ? (isCorrect ? 1 : -1) * WAGER_BASE_POINTS * (effectiveWager ?? 1)
        : null;
      const newBankPoints = isWagerMode
        ? Math.max(0, session.bankPoints + (pointsDelta ?? 0))
        : session.bankPoints;

      await ctx.db.insert(sessionAnswers).values({
        sessionId,
        questionId,
        answerId,
        isCorrect,
        wager: effectiveWager,
        pointsDelta,
      });

      const newCorrectCount = session.correctCount + (isCorrect ? 1 : 0);
      const existingAnswers = await ctx.db.query.sessionAnswers.findMany({
        where: eq(sessionAnswers.sessionId, sessionId),
      });
      const questionsAnswered = existingAnswers.length;
      const isComplete = questionsAnswered >= session.totalQuestions;

      if (isComplete) {
        const scorePct = (newCorrectCount / session.totalQuestions) * 100;
        await ctx.db
          .update(quizSessions)
          .set({
            correctCount: newCorrectCount,
            bankPoints: newBankPoints,
            status: "completed",
            score: scorePct.toFixed(2),
            completedAt: new Date(),
          })
          .where(eq(quizSessions.id, sessionId));
      } else {
        await ctx.db
          .update(quizSessions)
          .set({ correctCount: newCorrectCount, bankPoints: newBankPoints })
          .where(eq(quizSessions.id, sessionId));
      }

      return {
        isCorrect,
        correctAnswerId: correctAnswer!.id,
        currentScore: newCorrectCount,
        questionsAnswered,
        isComplete,
        pointsDelta,
        bankPoints: newBankPoints,
      };
    }),

  getResults: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const session = await ctx.db.query.quizSessions.findFirst({
        where: eq(quizSessions.id, input.id),
      });
      if (!session) throw new Error("Session not found");
      if (session.status !== "completed") throw new Error("Session is not completed");

      const sessionAnswerRows = await ctx.db.query.sessionAnswers.findMany({
        where: eq(sessionAnswers.sessionId, input.id),
      });

      const questionIds = sessionAnswerRows.map((a) => a.questionId);
      const questionRows = await ctx.db.query.questions.findMany({
        where: inArray(questions.id, questionIds),
        with: { answers: true },
      });

      const answerMap = new Map(questionRows.map((q) => [q.id, q]));

      const answerDetails = sessionAnswerRows.map((sa) => {
        const q = answerMap.get(sa.questionId)!;
        const selectedAnswer = q.answers.find((a) => a.id === sa.answerId)!;
        const correctAnswer = q.answers.find((a) => a.isCorrect)!;
        return {
          question: q.text,
          selectedAnswer: selectedAnswer.text,
          correctAnswer: correctAnswer.text,
          isCorrect: sa.isCorrect,
          wager: sa.wager,
          pointsDelta: sa.pointsDelta,
        };
      });

      const score = parseFloat(session.score ?? "0");
      return {
        sessionId: session.id,
        playerName: session.playerName,
        mode: session.mode,
        score,
        correctCount: session.correctCount,
        totalQuestions: session.totalQuestions,
        bankPoints: session.bankPoints,
        label: getLabel(score),
        completedAt: session.completedAt!.toISOString(),
        answers: answerDetails,
      };
    }),
});
