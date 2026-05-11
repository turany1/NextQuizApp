import { pgTable, uuid, text, timestamp, smallint, boolean, pgEnum, index } from "drizzle-orm/pg-core";

export const categoryEnum = pgEnum("category", [
  "javascript",
  "typescript",
  "css",
  "html",
  "general",
]);

export const difficultyEnum = pgEnum("difficulty", ["easy", "medium", "hard"]);

export const questions = pgTable(
  "questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    text: text("text").notNull(),
    category: categoryEnum("category").notNull().default("javascript"),
    difficulty: difficultyEnum("difficulty").notNull().default("easy"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    questionCatDiffIdx: index("question_cat_diff_idx").on(table.category, table.difficulty),
  })
);

export const answers = pgTable("answers", {
  id: uuid("id").defaultRandom().primaryKey(),
  questionId: uuid("question_id")
    .notNull()
    .references(() => questions.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  isCorrect: boolean("is_correct").notNull().default(false),
  order: smallint("order").notNull(),
});
