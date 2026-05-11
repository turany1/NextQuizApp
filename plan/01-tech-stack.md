# Tech Stack

## Monorepo Tooling

| Tool | Version | Role |
|------|---------|------|
| **Turborepo** | ^2 | Build orchestration, caching, pipeline |
| **pnpm** | ^9 | Workspace package manager |
| **TypeScript** | ^5.5 | Strictly typed everywhere (no `any`) |

---

## API Framework — Recommendation: Hono

### Options Considered

| Framework | Pros | Cons | Verdict |
|-----------|------|------|---------|
| **Hono** | Ultra-fast, TypeScript-first, tiny (~14 kB), runs on Node/Bun/Edge/CF Workers, tRPC adapter built-in, great middleware ecosystem | Newer, smaller community than Express | ✅ **Recommended** |
| **Fastify** | Mature, very fast, great plugin ecosystem, full TypeScript support | More boilerplate for schema validation, heavier | Good alternative |
| **tRPC standalone** | End-to-end type safety without any REST, zero glue code between web & api | Requires a HTTP adapter (Hono/Express), less REST-friendly for external consumers | Use as **layer on top** of Hono |
| **NestJS** | Enterprise-grade, DI, decorators, full structure | Very heavy, decorator-heavy style, slow cold starts | Overkill for this project |
| **Express** | Everyone knows it | No native TypeScript, slow, no modern DX | Skip |

### Decision: Hono + tRPC

```
apps/api  →  Hono (HTTP server)
                └── tRPC adapter  (type-safe router consumed by Next.js)
                └── REST routes   (for external clients / Postman testing)
```

Hono handles the HTTP layer (middleware, CORS, rate-limiting, logging).  
tRPC sits on top as a sub-router at `/trpc/*` for the web app.  
Plain REST routes remain at `/api/*` for debuggability.

---

## Frontend

| Tool | Role |
|------|------|
| **Next.js 15** | App Router, RSC, file-based routing |
| **React 19** | UI library |
| **Tailwind CSS v4** | Utility-first styling |
| **shadcn/ui** (optional) | Unstyled accessible primitives for atoms |
| **Framer Motion** | Animations (progress bar, card transitions) |
| **nuqs** | Type-safe URL search params |

---

## Database

| Tool | Role |
|------|------|
| **PostgreSQL 16** | Primary database |
| **Drizzle ORM** | TypeScript schema definition, migrations, query builder |
| **drizzle-kit** | Migration CLI |
| **@neondatabase/serverless** (or `pg`) | Database driver |

Drizzle chosen over Prisma because:
- Schema is written in TypeScript (not a DSL)
- Lightweight runtime, no binary generation step
- Native SQL escape hatch with full type inference

---

## Shared Packages

| Package | Contents |
|---------|----------|
| `packages/db` | Drizzle schema, migrations, typed query helpers |
| `packages/shared` | Shared Zod schemas, TypeScript types, constants |
| `packages/trpc` | tRPC router definition shared between api & web |

---

## Development Tools

| Tool | Role |
|------|------|
| **ESLint** | Linting (shared config in `packages/eslint-config`) |
| **Prettier** | Formatting |
| **Vitest** | Unit & integration tests |
| **Playwright** | E2E tests for the web app |
| **Docker Compose** | Local PostgreSQL instance |
