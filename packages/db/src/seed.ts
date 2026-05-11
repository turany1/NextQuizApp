import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import { questions, answers } from "./schema/index.js";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/modernjs",
});

const db = drizzle(pool);

type Category = "javascript" | "typescript" | "css" | "html" | "general";
type Difficulty = "easy" | "medium" | "hard";

interface SeedQuestion {
  text: string;
  category: Category;
  difficulty: Difficulty;
  answers: { text: string; isCorrect: boolean; order: number }[];
}

const seedData: SeedQuestion[] = [
  // JavaScript
  {
    text: "Which keyword declares a block-scoped variable in JavaScript?",
    category: "javascript",
    difficulty: "easy",
    answers: [
      { text: "var", isCorrect: false, order: 0 },
      { text: "let", isCorrect: true, order: 1 },
      { text: "int", isCorrect: false, order: 2 },
      { text: "dim", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "What is the result of typeof null in JavaScript?",
    category: "javascript",
    difficulty: "medium",
    answers: [
      { text: "'null'", isCorrect: false, order: 0 },
      { text: "'undefined'", isCorrect: false, order: 1 },
      { text: "'object'", isCorrect: true, order: 2 },
      { text: "'boolean'", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "Which array method creates a new array with transformed elements?",
    category: "javascript",
    difficulty: "easy",
    answers: [
      { text: "forEach()", isCorrect: false, order: 0 },
      { text: "filter()", isCorrect: false, order: 1 },
      { text: "reduce()", isCorrect: false, order: 2 },
      { text: "map()", isCorrect: true, order: 3 },
    ],
  },
  {
    text: "What does the '===' operator check?",
    category: "javascript",
    difficulty: "easy",
    answers: [
      { text: "Value equality with type coercion", isCorrect: false, order: 0 },
      { text: "Value and type equality, no coercion", isCorrect: true, order: 1 },
      { text: "Reference equality only", isCorrect: false, order: 2 },
      { text: "Truthy comparison", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "What does Promise.all() resolve with when all input promises resolve?",
    category: "javascript",
    difficulty: "medium",
    answers: [
      { text: "The first resolved value", isCorrect: false, order: 0 },
      { text: "The last resolved value", isCorrect: false, order: 1 },
      { text: "An array of all resolved values", isCorrect: true, order: 2 },
      { text: "Undefined", isCorrect: false, order: 3 },
    ],
  },

  // TypeScript
  {
    text: "Which TypeScript type means 'any value, but I'll narrow it before use'?",
    category: "typescript",
    difficulty: "medium",
    answers: [
      { text: "any", isCorrect: false, order: 0 },
      { text: "unknown", isCorrect: true, order: 1 },
      { text: "never", isCorrect: false, order: 2 },
      { text: "void", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "What does the 'readonly' modifier do on a property?",
    category: "typescript",
    difficulty: "easy",
    answers: [
      { text: "Prevents reassignment after initialization", isCorrect: true, order: 0 },
      { text: "Makes the property optional", isCorrect: false, order: 1 },
      { text: "Hides the property from JSON.stringify", isCorrect: false, order: 2 },
      { text: "Makes the property private", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "Which utility type makes all properties of T optional?",
    category: "typescript",
    difficulty: "easy",
    answers: [
      { text: "Required<T>", isCorrect: false, order: 0 },
      { text: "Readonly<T>", isCorrect: false, order: 1 },
      { text: "Partial<T>", isCorrect: true, order: 2 },
      { text: "Pick<T, K>", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "What is the inferred type of `const x = 'hello' as const`?",
    category: "typescript",
    difficulty: "medium",
    answers: [
      { text: "string", isCorrect: false, order: 0 },
      { text: "'hello'", isCorrect: true, order: 1 },
      { text: "any", isCorrect: false, order: 2 },
      { text: "Readonly<string>", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "Which type represents a value that never occurs (e.g. a function that always throws)?",
    category: "typescript",
    difficulty: "hard",
    answers: [
      { text: "void", isCorrect: false, order: 0 },
      { text: "null", isCorrect: false, order: 1 },
      { text: "never", isCorrect: true, order: 2 },
      { text: "undefined", isCorrect: false, order: 3 },
    ],
  },

  // CSS
  {
    text: "Which CSS property controls the space between flex items?",
    category: "css",
    difficulty: "easy",
    answers: [
      { text: "margin", isCorrect: false, order: 0 },
      { text: "gap", isCorrect: true, order: 1 },
      { text: "padding", isCorrect: false, order: 2 },
      { text: "spacing", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "What does 'position: sticky' do?",
    category: "css",
    difficulty: "medium",
    answers: [
      { text: "Always stays in viewport", isCorrect: false, order: 0 },
      { text: "Behaves like relative until a scroll threshold, then like fixed", isCorrect: true, order: 1 },
      { text: "Removes the element from layout", isCorrect: false, order: 2 },
      { text: "Sticks to the nearest absolute ancestor", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "Which unit is relative to the root element's font size?",
    category: "css",
    difficulty: "easy",
    answers: [
      { text: "em", isCorrect: false, order: 0 },
      { text: "px", isCorrect: false, order: 1 },
      { text: "rem", isCorrect: true, order: 2 },
      { text: "vh", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "Which selector has the highest specificity?",
    category: "css",
    difficulty: "medium",
    answers: [
      { text: ".class", isCorrect: false, order: 0 },
      { text: "#id", isCorrect: true, order: 1 },
      { text: "div", isCorrect: false, order: 2 },
      { text: "*", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "Which value of 'display' makes an element a grid container?",
    category: "css",
    difficulty: "easy",
    answers: [
      { text: "flex", isCorrect: false, order: 0 },
      { text: "grid", isCorrect: true, order: 1 },
      { text: "block", isCorrect: false, order: 2 },
      { text: "inline-grid", isCorrect: false, order: 3 },
    ],
  },

  // HTML
  {
    text: "Which HTML element is used for the most important page heading?",
    category: "html",
    difficulty: "easy",
    answers: [
      { text: "<header>", isCorrect: false, order: 0 },
      { text: "<h1>", isCorrect: true, order: 1 },
      { text: "<title>", isCorrect: false, order: 2 },
      { text: "<head>", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "Which attribute makes a form input required before submission?",
    category: "html",
    difficulty: "easy",
    answers: [
      { text: "mandatory", isCorrect: false, order: 0 },
      { text: "required", isCorrect: true, order: 1 },
      { text: "needed", isCorrect: false, order: 2 },
      { text: "validate", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "What does the <main> element represent?",
    category: "html",
    difficulty: "easy",
    answers: [
      { text: "The primary content of the document", isCorrect: true, order: 0 },
      { text: "The main navigation", isCorrect: false, order: 1 },
      { text: "The entry point for scripts", isCorrect: false, order: 2 },
      { text: "The first section in <body>", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "Which attribute provides alternative text for an image?",
    category: "html",
    difficulty: "easy",
    answers: [
      { text: "title", isCorrect: false, order: 0 },
      { text: "alt", isCorrect: true, order: 1 },
      { text: "description", isCorrect: false, order: 2 },
      { text: "caption", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "Which input type renders a date picker?",
    category: "html",
    difficulty: "medium",
    answers: [
      { text: "type=\"calendar\"", isCorrect: false, order: 0 },
      { text: "type=\"datepicker\"", isCorrect: false, order: 1 },
      { text: "type=\"date\"", isCorrect: true, order: 2 },
      { text: "type=\"day\"", isCorrect: false, order: 3 },
    ],
  },

  // General Web
  {
    text: "What does DOM stand for?",
    category: "general",
    difficulty: "easy",
    answers: [
      { text: "Document Object Model", isCorrect: true, order: 0 },
      { text: "Data Object Manager", isCorrect: false, order: 1 },
      { text: "Digital Output Mode", isCorrect: false, order: 2 },
      { text: "Document Order Method", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "Which HTTP status code means 'Not Found'?",
    category: "general",
    difficulty: "easy",
    answers: [
      { text: "200", isCorrect: false, order: 0 },
      { text: "301", isCorrect: false, order: 1 },
      { text: "404", isCorrect: true, order: 2 },
      { text: "500", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "What does CORS stand for?",
    category: "general",
    difficulty: "medium",
    answers: [
      { text: "Cross-Origin Resource Sharing", isCorrect: true, order: 0 },
      { text: "Client-Origin Request Standard", isCorrect: false, order: 1 },
      { text: "Cross-Object Reference System", isCorrect: false, order: 2 },
      { text: "Common Origin Routing Spec", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "Which protocol does HTTPS use to encrypt traffic?",
    category: "general",
    difficulty: "medium",
    answers: [
      { text: "SSH", isCorrect: false, order: 0 },
      { text: "TLS", isCorrect: true, order: 1 },
      { text: "FTP", isCorrect: false, order: 2 },
      { text: "WPA", isCorrect: false, order: 3 },
    ],
  },
  {
    text: "What does an HTTP 'cache-control: no-store' header do?",
    category: "general",
    difficulty: "hard",
    answers: [
      { text: "Caches only on the server", isCorrect: false, order: 0 },
      { text: "Allows caching but requires revalidation", isCorrect: false, order: 1 },
      { text: "Prevents any caching of the response", isCorrect: true, order: 2 },
      { text: "Caches indefinitely", isCorrect: false, order: 3 },
    ],
  },
];

async function seed() {
  console.log(`Seeding ${seedData.length} questions...`);
  let inserted = 0;
  let skipped = 0;

  for (const q of seedData) {
    const existing = await db.select({ id: questions.id }).from(questions).where(eq(questions.text, q.text)).limit(1);
    if (existing.length > 0) {
      // Backfill category/difficulty for legacy rows that may have been seeded with defaults.
      await db
        .update(questions)
        .set({ category: q.category, difficulty: q.difficulty })
        .where(eq(questions.id, existing[0].id));
      skipped++;
      continue;
    }

    const [question] = await db
      .insert(questions)
      .values({ text: q.text, category: q.category, difficulty: q.difficulty })
      .returning();

    await db
      .insert(answers)
      .values(q.answers.map((a) => ({ ...a, questionId: question.id })));
    inserted++;
  }

  console.log(`Seeding complete. Inserted: ${inserted}, updated existing: ${skipped}.`);
  await pool.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
