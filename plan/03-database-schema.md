# Database Schema (Drizzle ORM + PostgreSQL)

## Entity Relationship

```
users ─────────────────────┐
                           │ 1:N
quiz_sessions ─────────────┤
  │                        │
  │ 1:N                    │
session_answers            │
  │                        │
  │ N:1                    │
questions ─── answers ─────┘
  (N:M via session_answers)
```

---

## Tables

### `users`
Optional — tracks named players for the leaderboard.

```typescript
// packages/db/src/schema/users.ts
export const users = pgTable("users", {
  id:         uuid("id").defaultRandom().primaryKey(),
  name:       varchar("name", { length: 100 }).notNull(),
  email:      varchar("email", { length: 255 }).unique(),
  createdAt:  timestamp("created_at").defaultNow().notNull(),
});
```

### `questions`
The question bank — seeded with the original 5 JS trivia questions and extendable.

```typescript
// packages/db/src/schema/questions.ts
export const categoryEnum = pgEnum("category", [
  "javascript", "typescript", "css", "html", "general"
]);

export const difficultyEnum = pgEnum("difficulty", [
  "easy", "medium", "hard"
]);

export const questions = pgTable("questions", {
  id:         uuid("id").defaultRandom().primaryKey(),
  text:       text("text").notNull(),
  category:   categoryEnum("category").notNull().default("javascript"),
  difficulty: difficultyEnum("difficulty").notNull().default("easy"),
  createdAt:  timestamp("created_at").defaultNow().notNull(),
});
```

### `answers`
Each question has exactly 4 answer options; exactly one has `isCorrect = true`.

```typescript
export const answers = pgTable("answers", {
  id:         uuid("id").defaultRandom().primaryKey(),
  questionId: uuid("question_id").notNull().references(() => questions.id, {
                onDelete: "cascade"
              }),
  text:       text("text").notNull(),
  isCorrect:  boolean("is_correct").notNull().default(false),
  order:      smallint("order").notNull(),  // 0-3, display order
});
```

### `quiz_sessions`
One session = one full quiz run. Stores final score when completed.

```typescript
export const sessionStatusEnum = pgEnum("session_status", [
  "in_progress", "completed", "abandoned"
]);

export const quizSessions = pgTable("quiz_sessions", {
  id:          uuid("id").defaultRandom().primaryKey(),
  userId:      uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  playerName:  varchar("player_name", { length: 100 }),  // nullable guest name
  status:      sessionStatusEnum("status").notNull().default("in_progress"),
  totalQuestions: smallint("total_questions").notNull(),
  correctCount:   smallint("correct_count").notNull().default(0),
  score:          numeric("score", { precision: 5, scale: 2 }),  // percentage 0-100
  startedAt:   timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});
```

### `session_answers`
Records which answer was chosen for each question in a session.

```typescript
export const sessionAnswers = pgTable("session_answers", {
  id:         uuid("id").defaultRandom().primaryKey(),
  sessionId:  uuid("session_id").notNull().references(() => quizSessions.id, {
                onDelete: "cascade"
              }),
  questionId: uuid("question_id").notNull().references(() => questions.id),
  answerId:   uuid("answer_id").notNull().references(() => answers.id),
  isCorrect:  boolean("is_correct").notNull(),
  answeredAt: timestamp("answered_at").defaultNow().notNull(),
});
```

---

## Indexes

```typescript
// Leaderboard query performance
export const sessionScoreIdx = index("session_score_idx")
  .on(quizSessions.score, quizSessions.completedAt);

// Filtering questions by category/difficulty
export const questionCatDiffIdx = index("question_cat_diff_idx")
  .on(questions.category, questions.difficulty);

// Per-session answer lookup
export const sessionAnswerIdx = index("session_answer_idx")
  .on(sessionAnswers.sessionId);
```

---

## Seed Data

The original 5 questions from `app.js` are seeded automatically via a `seed.ts` script:

```
1. "Which keyword declares a block-scoped variable in JavaScript?"
   → var | [let] | int | dim

2. "What does DOM stand for?"
   → [Document Object Model] | Data Object Manager | Digital Output Mode | Document Order Method

3. "Which method selects an element by its ID?"
   → querySelector() | getElement() | [getElementById()] | findById()

4. "What is the result of typeof null in JavaScript?"
   → 'null' | 'undefined' | ['object'] | 'boolean'

5. "Which array method creates a new array with transformed elements?"
   → forEach() | filter() | reduce() | [map()]
```

Additional questions can be added per category to make the quiz dynamic (random 5-question draw from the pool).

---

## Migration Workflow

```bash
# Generate migration from schema changes
pnpm --filter @modernjs/db db:generate

# Apply migrations to database
pnpm --filter @modernjs/db db:migrate

# Seed the database
pnpm --filter @modernjs/db db:seed

# Open Drizzle Studio (DB GUI)
pnpm --filter @modernjs/db db:studio
```
