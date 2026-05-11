import { pgTable, uuid, varchar, timestamp, smallint, boolean, pgEnum, numeric, index } from "drizzle-orm/pg-core";
import { users } from "./users";
import { questions, categoryEnum } from "./questions";
import { answers } from "./questions";

export const sessionStatusEnum = pgEnum("session_status", [
  "in_progress",
  "completed",
  "abandoned",
]);

export const quizSessions = pgTable(
  "quiz_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    playerName: varchar("player_name", { length: 100 }),
    category: categoryEnum("category"),
    status: sessionStatusEnum("status").notNull().default("in_progress"),
    totalQuestions: smallint("total_questions").notNull(),
    correctCount: smallint("correct_count").notNull().default(0),
    score: numeric("score", { precision: 5, scale: 2 }),
    startedAt: timestamp("started_at").defaultNow().notNull(),
    completedAt: timestamp("completed_at"),
  },
  (table) => ({
    sessionScoreIdx: index("session_score_idx").on(table.score, table.completedAt),
    sessionCategoryScoreIdx: index("session_category_score_idx").on(table.category, table.score, table.completedAt),
  })
);

export const sessionAnswers = pgTable(
  "session_answers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => quizSessions.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id),
    answerId: uuid("answer_id")
      .notNull()
      .references(() => answers.id),
    isCorrect: boolean("is_correct").notNull(),
    answeredAt: timestamp("answered_at").defaultNow().notNull(),
  },
  (table) => ({
    sessionAnswerIdx: index("session_answer_idx").on(table.sessionId),
  })
);
