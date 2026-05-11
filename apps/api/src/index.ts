import "dotenv/config";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "./middleware/logger.js";
import { questionsRoute } from "./routes/questions.js";
import { sessionsRoute } from "./routes/sessions.js";
import { leaderboardRoute } from "./routes/leaderboard.js";
import { handleTrpc } from "./trpc.js";

const app = new Hono();

const corsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:3000";
app.use("*", cors({ origin: corsOrigin }));
app.use("*", logger);

app.route("/api/questions", questionsRoute);
app.route("/api/sessions", sessionsRoute);
app.route("/api/leaderboard", leaderboardRoute);

app.all("/trpc/*", (c) => handleTrpc(c));

app.get("/health", (c) => c.json({ status: "ok" }));

const port = parseInt(process.env.PORT ?? "3001");
serve({ fetch: app.fetch, port }, () => {
  console.log(`API running on http://localhost:${port}`);
});
