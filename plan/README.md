# Quiz App — Turborepo Monorepo Migration Plan

## TL;DR

Migrate a vanilla-JS quiz app into a full-stack TypeScript Turborepo monorepo:
- **web** → Next.js 15 (App Router) + Tailwind CSS, atomic component design
- **api** → Hono v4 (recommended) REST + tRPC adapter
- **packages/db** → Drizzle ORM + PostgreSQL
- **packages/shared** → shared TypeScript types & Zod schemas
- **packages/trpc** → end-to-end type-safe router consumed by both apps

## Plan Documents

| # | File | Contents |
|---|------|----------|
| 1 | [01-tech-stack.md](./01-tech-stack.md) | Technology choices & rationale |
| 2 | [02-project-structure.md](./02-project-structure.md) | Full directory tree |
| 3 | [03-database-schema.md](./03-database-schema.md) | Drizzle schema + ERD |
| 4 | [04-api-design.md](./04-api-design.md) | REST + tRPC endpoint catalogue |
| 5 | [05-component-architecture.md](./05-component-architecture.md) | Atomic design breakdown |
| 6 | [06-implementation-steps.md](./06-implementation-steps.md) | Ordered implementation checklist |

## Original App Features (to preserve)

- 5 JavaScript trivia questions with 4 answer options each
- Progress bar tracking current question
- Immediate visual feedback (correct = green, wrong = red)
- Results screen with score percentage and performance label
- "Play Again" restart flow
- Dark theme (`#0f0f1a` background, `#6c5ce7` purple primary)
