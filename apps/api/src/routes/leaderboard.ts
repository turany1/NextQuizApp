import { Hono } from "hono";
import { desc, eq } from "drizzle-orm";
import { db, quizSessions } from "@modernjs/db";

export const leaderboardRoute = new Hono();

leaderboardRoute.get("/", async (c) => {
  const limit = Math.min(parseInt(c.req.query("limit") ?? "10"), 50);
  const offset = parseInt(c.req.query("offset") ?? "0");

  const rows = await db.query.quizSessions.findMany({
    where: eq(quizSessions.status, "completed"),
    orderBy: [desc(quizSessions.score), desc(quizSessions.completedAt)],
    limit,
    offset,
  });

  const total = await db.$count(quizSessions, eq(quizSessions.status, "completed"));

  return c.json({
    data: rows.map((s, i) => ({
      rank: offset + i + 1,
      playerName: s.playerName ?? "Anonymous",
      score: parseFloat(s.score ?? "0"),
      completedAt: s.completedAt!.toISOString(),
    })),
    total,
  });
});
