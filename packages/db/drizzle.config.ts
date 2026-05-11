import type { Config } from "drizzle-kit";

export default {
  schema: [
    "./src/schema/users.ts",
    "./src/schema/questions.ts",
    "./src/schema/sessions.ts",
    "./src/schema/relations.ts",
  ],
  out: "./src/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/modernjs",
  },
} satisfies Config;
