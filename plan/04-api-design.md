# API Design

## Base URL

```
http://localhost:3001
```

---

## REST Endpoints (Hono)

All responses use `Content-Type: application/json`.  
Errors follow `{ error: string, code: string }` shape.

### Questions

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/questions` | List all questions (paginated, filterable) |
| `GET` | `/api/questions/:id` | Single question with answers |
| `POST` | `/api/questions` | Create a question (admin) |

**GET /api/questions**
```
Query params:
  category   = javascript | typescript | css | html | general
  difficulty = easy | medium | hard
  limit      = number (default 5)
  offset     = number (default 0)

Response 200:
{
  "data": [
    {
      "id": "uuid",
      "text": "Which keyword declares a block-scoped variable?",
      "category": "javascript",
      "difficulty": "easy",
      "answers": [
        { "id": "uuid", "text": "var", "order": 0 },
        { "id": "uuid", "text": "let", "order": 1 },
        { "id": "uuid", "text": "int", "order": 2 },
        { "id": "uuid", "text": "dim", "order": 3 }
      ]
    }
  ],
  "total": 5,
  "limit": 5,
  "offset": 0
}
```

Note: `isCorrect` is **never** sent to the client — validation happens server-side.

---

### Quiz Sessions

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/sessions` | Start a new quiz session |
| `GET` | `/api/sessions/:id` | Get session state |
| `POST` | `/api/sessions/:id/answers` | Submit an answer for a question |
| `GET` | `/api/sessions/:id/results` | Get final results (only when completed) |

**POST /api/sessions**
```
Request body:
{
  "playerName": "Stepan",      ← optional
  "category": "javascript",    ← optional, defaults to random mix
  "difficulty": "easy",        ← optional
  "questionCount": 5           ← optional, defaults to 5
}

Response 201:
{
  "sessionId": "uuid",
  "questions": [ ...5 question objects without isCorrect ],
  "startedAt": "2026-05-11T..."
}
```

**POST /api/sessions/:id/answers**
```
Request body:
{
  "questionId": "uuid",
  "answerId": "uuid"
}

Response 200:
{
  "isCorrect": true,
  "correctAnswerId": "uuid",
  "currentScore": 1,
  "questionsAnswered": 1,
  "isComplete": false
}
```

**GET /api/sessions/:id/results**
```
Response 200 (only if session is completed):
{
  "sessionId": "uuid",
  "playerName": "Stepan",
  "score": 80.00,
  "correctCount": 4,
  "totalQuestions": 5,
  "label": "Excellent!",
  "completedAt": "2026-05-11T...",
  "answers": [
    {
      "question": "Which keyword...?",
      "selectedAnswer": "let",
      "correctAnswer": "let",
      "isCorrect": true
    }
  ]
}
```

Score labels:
- `≥ 80%` → "Excellent!"
- `≥ 50%` → "Good effort!"
- `< 50%` → "Keep practicing!"

---

### Leaderboard

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/leaderboard` | Top scores (paginated) |

**GET /api/leaderboard**
```
Query params:
  limit  = number (default 10, max 50)
  offset = number (default 0)

Response 200:
{
  "data": [
    {
      "rank": 1,
      "playerName": "Stepan",
      "score": 100.00,
      "completedAt": "2026-05-11T..."
    }
  ],
  "total": 42
}
```

---

## tRPC Router (type-safe layer)

Mounted at `/trpc/*`, consumed directly by the Next.js web app.

```typescript
// packages/trpc/src/index.ts

export const appRouter = router({
  questions: router({
    list:    questionsRouter.list,   // input: ListQuestionsInput
    byId:    questionsRouter.byId,   // input: { id: string }
  }),

  sessions: router({
    create:    sessionsRouter.create,   // input: CreateSessionInput
    getById:   sessionsRouter.getById,  // input: { id: string }
    submitAnswer: sessionsRouter.submitAnswer,
    getResults: sessionsRouter.getResults,
  }),

  leaderboard: router({
    list: leaderboardRouter.list,   // input: PaginationInput
  }),
});

export type AppRouter = typeof appRouter;
```

The `AppRouter` type is imported by `apps/web` for full client-side type inference — no manual type duplication.

---

## Middleware Stack (Hono)

```
Request
  └── logger (request ID, method, path, duration)
  └── CORS (allowed: localhost:3000 in dev, prod domain)
  └── rateLimiter (100 req/min per IP)
  └── bodyLimit (1 MB max)
  └── routes
        ├── /api/*    (REST handlers)
        └── /trpc/*   (tRPC adapter)
```

---

## Environment Variables

```bash
# apps/api/.env.example
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/modernjs
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```
