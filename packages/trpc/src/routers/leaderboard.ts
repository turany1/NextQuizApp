import { and, count, desc, eq } from "drizzle-orm";
import { quizSessions } from "@modernjs/db";
import { LeaderboardInputSchema } from "@modernjs/shared";
import { router, publicProcedure } from "../trpc.js";

export const leaderboardRouter = router({
  list: publicProcedure.input(LeaderboardInputSchema).query(async ({ ctx, input }) => {
    const { limit, offset, category } = input;

    const conditions = [eq(quizSessions.status, "completed")];
    if (category) conditions.push(eq(quizSessions.category, category));
    const where = conditions.length === 1 ? conditions[0] : and(...conditions);

    const rows = await ctx.db.query.quizSessions.findMany({
      where,
      orderBy: [desc(quizSessions.score), desc(quizSessions.completedAt)],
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
        completedAt: s.completedAt!.toISOString(),
      })),
      total,
    };
  }),
});
