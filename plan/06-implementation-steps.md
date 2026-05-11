# Implementation Steps

Ordered checklist. Each phase builds on the previous.

---

## Phase 0 — Repo Bootstrap

- [ ] Delete original `index.html`, `app.js`, `style.css` (keep `.idea/` if desired)
- [ ] Initialize git repository (`git init`)
- [ ] Create root `package.json` with `pnpm` workspaces
- [ ] Create `pnpm-workspace.yaml`
- [ ] Create `turbo.json` with `build`, `dev`, `lint`, `test` pipeline
- [ ] Add root `tsconfig.json` (base config, `strict: true`)
- [ ] Add root `.gitignore` (node_modules, .env, logs/, .next/, dist/)
- [ ] Add root `.prettierrc` and `.eslintrc.js`
- [ ] Install Turborepo: `pnpm add -D turbo -w`

---

## Phase 1 — Database Package (`packages/db`)

- [ ] Create `packages/db/package.json` (`@modernjs/db`)
- [ ] Install: `drizzle-orm`, `drizzle-kit`, `pg`, `@types/pg`
- [ ] Write schema files:
  - `src/schema/users.ts`
  - `src/schema/questions.ts` (with `categoryEnum`, `difficultyEnum`)
  - `src/schema/sessions.ts` (`quizSessions`, `sessionAnswers`)
- [ ] Write `src/client.ts` — exports typed `db` instance
- [ ] Write `src/index.ts` — re-exports all schemas and client
- [ ] Create `drizzle.config.ts`
- [ ] Add scripts: `db:generate`, `db:migrate`, `db:seed`, `db:studio`
- [ ] Write `src/seed.ts` — inserts the 5 original questions with correct answers
- [ ] Create `docker-compose.yml` at root (PostgreSQL 16 + pgAdmin)
- [ ] Run first migration and verify seed

---

## Phase 2 — Shared Package (`packages/shared`)

- [ ] Create `packages/shared/package.json` (`@modernjs/shared`)
- [ ] Install: `zod`
- [ ] Write Zod schemas:
  - `src/schemas/question.ts` — `ListQuestionsInput`, `QuestionDto`
  - `src/schemas/session.ts` — `CreateSessionInput`, `SubmitAnswerInput`, `SessionResultDto`
  - `src/schemas/leaderboard.ts` — `LeaderboardEntry`, `PaginationInput`
- [ ] Export everything from `src/index.ts`

---

## Phase 3 — tRPC Package (`packages/trpc`)

- [ ] Create `packages/trpc/package.json` (`@modernjs/trpc`)
- [ ] Install: `@trpc/server`
- [ ] Write `src/context.ts` — define `Context` type (includes `db`)
- [ ] Write routers:
  - `src/routers/questions.ts`
  - `src/routers/sessions.ts`
  - `src/routers/leaderboard.ts`
- [ ] Write `src/index.ts` — assemble `appRouter`, export `AppRouter` type

---

## Phase 4 — API App (`apps/api`)

- [ ] Create `apps/api/package.json` (`@modernjs/api`)
- [ ] Install: `hono`, `@hono/node-server`, `@trpc/server`, `dotenv`
- [ ] Write middleware:
  - `src/middleware/logger.ts`
  - `src/middleware/cors.ts` (configured from env)
- [ ] Write REST routes:
  - `src/routes/questions.ts`
  - `src/routes/sessions.ts`
  - `src/routes/leaderboard.ts`
- [ ] Write `src/trpc.ts` — mount tRPC adapter at `/trpc`
- [ ] Write `src/index.ts` — compose Hono app, start server
- [ ] Add `.env.example`
- [ ] Add `dev` script (tsx watch), `start` script (compiled JS)
- [ ] Test all endpoints with `curl` or HTTPie

---

## Phase 5 — Web App Scaffold (`apps/web`)

- [ ] Create Next.js app: `pnpm create next-app@latest web --typescript --tailwind --app --no-src-dir` then move to `apps/web`
  - Or scaffold manually for full control
- [ ] Configure `tailwind.config.ts` with custom design tokens:
  ```
  background, surface, surface-light, foreground, muted,
  primary, primary-dark, correct, wrong
  ```
- [ ] Configure `next.config.ts` to proxy `/api` and `/trpc` to `apps/api`
- [ ] Install: `@trpc/client`, `@trpc/react-query`, `@tanstack/react-query`, `framer-motion`
- [ ] Set up tRPC client in `src/lib/trpc.ts`
- [ ] Create `src/app/layout.tsx` with providers (TRPCProvider, QueryClientProvider)

---

## Phase 6 — Atom Components

Build in this order (simplest first):

- [ ] `Spinner` — pure CSS/Tailwind animated ring
- [ ] `Icon` — Lucide wrapper
- [ ] `Badge` — all variants
- [ ] `Typography` — `.Heading`, `.Text`, `.Label` with all size/color variants
- [ ] `ProgressBar` — animated width, color variants
- [ ] `Card` — default + elevated variants
- [ ] `Button` — all variants (primary, secondary, outline, ghost, danger, correct, wrong) + sizes + loading state

---

## Phase 7 — Molecule Components

- [ ] `ErrorBadge` — uses `Badge` + `Icon`
- [ ] `InputField` — uses `Typography.Label` + `input` element + `ErrorBadge`
- [ ] `ScoreBadge` — circular score display, color-coded
- [ ] `LeaderboardRow` — uses `Badge` (rank) + `Typography`
- [ ] `QuizOption` — uses `Button` with A/B/C/D `Badge` prefix + `OptionState` variants

---

## Phase 8 — Organism Components

- [ ] `Navbar` — navigation links, active state detection via `usePathname`
- [ ] `QuizHeader` — uses `Typography.Heading` + `ProgressBar` + `Typography.Text`
- [ ] `QuestionCard` — uses `Card` + `Typography` + list of `QuizOption` + Framer Motion exit/enter
- [ ] `ResultScreen` — uses `Card` (elevated) + `ScoreBadge` + `Typography` + `Button`
- [ ] `LeaderboardTable` — uses `LeaderboardRow` + `Spinner`

---

## Phase 9 — Hooks & State

- [ ] `useQuiz(sessionId)` — manages:
  - Current question index
  - Selected answer state
  - Score tracking
  - Navigation to next question
  - Submission via tRPC mutation
- [ ] `useLeaderboard()` — tRPC query with pagination
- [ ] Session creation on "Start Quiz" click

---

## Phase 10 — Page Views

- [ ] `HomeView.tsx` — start screen with optional name input, Start Quiz button
- [ ] `QuizView.tsx` — renders `QuizHeader` → `QuestionCard` or `ResultScreen`
- [ ] `LeaderboardView.tsx` — renders `LeaderboardTable`
- [ ] Wire `app/page.tsx` → `<HomeView />`
- [ ] Wire `app/quiz/page.tsx` → `<QuizView />`
- [ ] Wire `app/leaderboard/page.tsx` → `<LeaderboardView />`

---

## Phase 11 — Polish & Extras

- [ ] Add `AnimatePresence` transitions between quiz states (enter/exit animations)
- [ ] Add loading skeletons for `QuestionCard` and `LeaderboardTable`
- [ ] Add keyboard navigation (1-4 keys for answer selection, Enter to confirm)
- [ ] Add error boundary and global error UI
- [ ] Responsive layout (mobile-first, matches original `max-w-620px` card)
- [ ] Favicon and metadata in `layout.tsx`
- [ ] Category/difficulty selection on `HomeView`

---

## Phase 12 — tmux Script

- [ ] Write `start.sh` at repo root (see `07-tmux-script.md`)
- [ ] Test full startup: DB → API → Web → all healthy

---

## Phase 13 — Testing (Optional but Recommended)

- [ ] Unit tests for `useQuiz` hook (Vitest + React Testing Library)
- [ ] Unit tests for atom components (snapshot + interaction)
- [ ] API integration tests (Hono test client + real DB)
- [ ] E2E: full quiz flow (Playwright)

---

## Turbo Pipeline (`turbo.json`)

```json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "outputs": []
    },
    "test": {
      "dependsOn": ["build"]
    },
    "db:migrate": {
      "cache": false
    },
    "db:seed": {
      "cache": false
    }
  }
}
```

## pnpm-workspace.yaml

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

## Root package.json scripts

```json
{
  "scripts": {
    "dev":         "turbo dev",
    "build":       "turbo build",
    "lint":        "turbo lint",
    "test":        "turbo test",
    "db:migrate":  "turbo db:migrate",
    "db:seed":     "turbo db:seed",
    "db:studio":   "pnpm --filter @modernjs/db db:studio",
    "docker:up":   "docker compose up -d",
    "docker:down": "docker compose down"
  }
}
```
