export { router, publicProcedure } from "./trpc.js";
export { questionsRouter } from "./routers/questions.js";
export { sessionsRouter } from "./routers/sessions.js";
export { leaderboardRouter } from "./routers/leaderboard.js";

import { router } from "./trpc.js";
import { questionsRouter } from "./routers/questions.js";
import { sessionsRouter } from "./routers/sessions.js";
import { leaderboardRouter } from "./routers/leaderboard.js";

export const appRouter = router({
  questions: questionsRouter,
  sessions: sessionsRouter,
  leaderboard: leaderboardRouter,
});

export type AppRouter = typeof appRouter;
