import { and, count, desc, eq } from "drizzle-orm";
import { quizSessions } from "@modernjs/db";
import { LeaderboardInputSchema } from "@modernjs/shared";
import { router, publicProcedure } from "../trpc.js";

export const leaderboardRouter = router({
  list: publicProcedure.input(LeaderboardInputSchema).query(async ({ ctx, input }) => {
    const { limit, offset, category, mode } = input;

    const conditions = [
      eq(quizSessions.status, "completed"),
      eq(quizSessions.mode, mode),
    ];
    if (category) conditions.push(eq(quizSessions.category, category));
    const where = and(...conditions);

    const orderBy =
      mode === "wager"
        ? [desc(quizSessions.bankPoints), desc(quizSessions.completedAt)]
        : [desc(quizSessions.score), desc(quizSessions.completedAt)];

    const rows = await ctx.db.query.quizSessions.findMany({
      where,
      orderBy,
      limit,
      offset,
    });

    const [{ total }] = await ctx.db
      .select({ total: count() })
      .from(quizSessions)
      .where(where);

    return {
      data: rows.map((s, i) => ({
        rank: offset + i + 1,
        playerName: s.playerName ?? "Anonymous",
        score: parseFloat(s.score ?? "0"),
        bankPoints: s.bankPoints,
        mode: s.mode,
        completedAt: s.completedAt!.toISOString(),
      })),
      total,
    };
  }),
});
