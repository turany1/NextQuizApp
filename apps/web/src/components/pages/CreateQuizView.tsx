"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/organisms/Navbar/Navbar";
import { Card } from "@/components/atoms/Card/Card";
import { Typography } from "@/components/atoms/Typography/Typography";
import { Button } from "@/components/atoms/Button/Button";
import { InputField } from "@/components/molecules/InputField/InputField";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { slugifyCategory, type CreateQuestionInput } from "@modernjs/shared";

type Mode = "paste" | "url" | "builder";
type Difficulty = CreateQuestionInput["difficulty"];

const difficulties: Difficulty[] = ["easy", "medium", "hard"];

const JSON_PLACEHOLDER = `[
  {
    "question": "Which keyword declares a block-scoped variable?",
    "answers": ["var", "let", "int"],
    "correct": 1,
    "category": "my-new-topic",
    "difficulty": "easy"
  }
]`;

interface RawQuestion {
  question?: unknown;
  text?: unknown;
  answers?: unknown;
  correct?: unknown;
  correctIndex?: unknown;
  category?: unknown;
  difficulty?: unknown;
}

function normalizeQuestions(data: unknown): CreateQuestionInput[] {
  if (!Array.isArray(data)) {
    throw new Error("Expected a JSON array of questions.");
  }
  if (data.length === 0) {
    throw new Error("Provide at least one question.");
  }
  return data.map((raw, i) => {
    const q = raw as RawQuestion;
    const text = typeof q.text === "string" ? q.text : typeof q.question === "string" ? q.question : "";
    if (!text.trim()) throw new Error(`Question ${i + 1}: missing "question" or "text".`);

    if (!Array.isArray(q.answers) || q.answers.some((a) => typeof a !== "string")) {
      throw new Error(`Question ${i + 1}: "answers" must be an array of strings.`);
    }
    if (q.answers.length < 2) throw new Error(`Question ${i + 1}: need at least 2 answers.`);

    const correctIndex = typeof q.correctIndex === "number" ? q.correctIndex
      : typeof q.correct === "number" ? q.correct
      : -1;
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= q.answers.length) {
      throw new Error(`Question ${i + 1}: "correct" must be a valid index into "answers".`);
    }

    const rawCategory = typeof q.category === "string" && q.category.trim() ? q.category : "general";
    const category = slugifyCategory(rawCategory) || "general";
    const difficulty = (difficulties as string[]).includes(q.difficulty as string)
      ? (q.difficulty as Difficulty)
      : "easy";

    return {
      text: text.trim(),
      answers: (q.answers as string[]).map((a) => a.trim()),
      correctIndex,
      category,
      difficulty,
    };
  });
}

export function CreateQuizView() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("paste");
  const createBatch = trpc.questions.createBatch.useMutation();
  const { data: existingCategories } = trpc.questions.categories.useQuery();
  const knownCategories = (existingCategories ?? []).map((c) => c.category);
  const utils = trpc.useUtils();

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [jsonText, setJsonText] = useState("");
  const [url, setUrl] = useState("");
  const [urlLoading, setUrlLoading] = useState(false);

  const [builderQuestions, setBuilderQuestions] = useState<CreateQuestionInput[]>([
    { text: "", answers: ["", ""], correctIndex: 0, category: "general", difficulty: "easy" },
  ]);

  const loading = createBatch.isPending || urlLoading;

  function clearStatus() {
    setError(null);
    setSuccess(null);
  }

  async function submit(payload: CreateQuestionInput[]) {
    clearStatus();
    try {
      const result = await createBatch.mutateAsync({ questions: payload });
      await utils.questions.categories.invalidate();
      setSuccess(`Added ${result.insertedCount} question${result.insertedCount === 1 ? "" : "s"} to the bank.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong saving questions.");
    }
  }

  async function handleSubmitPasted() {
    clearStatus();
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch (e) {
      setError("Invalid JSON: " + (e instanceof Error ? e.message : "parse error"));
      return;
    }
    try {
      await submit(normalizeQuestions(parsed));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not validate questions.");
    }
  }

  async function handleSubmitFromUrl() {
    clearStatus();
    if (!url.trim()) {
      setError("Enter a URL to fetch from.");
      return;
    }
    setUrlLoading(true);
    try {
      const res = await fetch(url.trim(), { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`Request failed: ${res.status} ${res.statusText}`);
      const data: unknown = await res.json();
      await submit(normalizeQuestions(data));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch questions.");
    } finally {
      setUrlLoading(false);
    }
  }

  async function handleSubmitBuilder() {
    clearStatus();
    try {
      const cleaned = builderQuestions.map((q, i) => {
        const text = q.text.trim();
        const answers = q.answers.map((a) => a.trim());
        if (!text) throw new Error(`Question ${i + 1}: text is required.`);
        if (answers.length < 2 || answers.some((a) => !a)) {
          throw new Error(`Question ${i + 1}: all answers must be non-empty.`);
        }
        if (q.correctIndex < 0 || q.correctIndex >= answers.length) {
          throw new Error(`Question ${i + 1}: pick a correct answer.`);
        }
        const category = slugifyCategory(q.category) || "general";
        if (!category) throw new Error(`Question ${i + 1}: category is required.`);
        return { ...q, text, answers, category };
      });
      await submit(cleaned);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not validate questions.");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="px-4 py-10">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Typography.Heading as="h1" size="xl" color="primary" className="mb-2">
                Create Quiz
              </Typography.Heading>
              <Typography.Text color="muted">
                Add your own questions to the bank. They will appear in the matching category on the home page.
              </Typography.Text>
            </div>
            <Button variant="outline" size="md" onClick={() => router.push("/")}>
              Back
            </Button>
          </div>

          <TabBar mode={mode} onChange={(m) => { setMode(m); clearStatus(); }} disabled={loading} />

          <Card variant="elevated" padding="lg">
            {mode === "paste" && (
              <PastePanel
                value={jsonText}
                onChange={setJsonText}
                onSubmit={handleSubmitPasted}
                loading={loading}
              />
            )}
            {mode === "url" && (
              <UrlPanel
                value={url}
                onChange={setUrl}
                onSubmit={handleSubmitFromUrl}
                loading={loading}
              />
            )}
            {mode === "builder" && (
              <BuilderPanel
                questions={builderQuestions}
                onChange={setBuilderQuestions}
                onSubmit={handleSubmitBuilder}
                loading={loading}
                knownCategories={knownCategories}
              />
            )}
          </Card>

          {error && (
            <Card variant="default" padding="md" className="border border-wrong/40">
              <Typography.Text size="sm" className="text-wrong">{error}</Typography.Text>
            </Card>
          )}
          {success && (
            <Card variant="default" padding="md" className="border border-correct/40">
              <div className="flex items-center justify-between gap-4">
                <Typography.Text size="sm" className="text-correct">{success}</Typography.Text>
                <Button variant="primary" size="sm" onClick={() => router.push("/")}>
                  Go to Home
                </Button>
              </div>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}

interface TabBarProps {
  mode: Mode;
  onChange: (m: Mode) => void;
  disabled?: boolean;
}

function TabBar({ mode, onChange, disabled }: TabBarProps) {
  const tabs: { id: Mode; label: string }[] = [
    { id: "paste", label: "Paste JSON" },
    { id: "url", label: "Fetch from URL" },
    { id: "builder", label: "Build with UI" },
  ];
  return (
    <div className="flex gap-2 rounded-lg bg-surface p-1">
      {tabs.map((t) => {
        const active = t.id === mode;
        return (
          <button
            key={t.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(t.id)}
            className={cn(
              "flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              "disabled:cursor-not-allowed disabled:opacity-50",
              active ? "bg-primary text-background" : "text-muted hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

interface PastePanelProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  loading: boolean;
}

function PastePanel({ value, onChange, onSubmit, loading }: PastePanelProps) {
  return (
    <div className="flex flex-col gap-4">
      <Typography.Text size="sm" color="muted">
        Paste a JSON array of questions. Each item needs <code>question</code>, <code>answers</code> (≥2), and
        a 0-based <code>correct</code> index. <code>category</code> and <code>difficulty</code> are optional.
      </Typography.Text>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={loading}
        rows={14}
        placeholder={JSON_PLACEHOLDER}
        className={cn(
          "w-full rounded-lg px-3 py-2.5 bg-surface-light text-foreground font-mono text-sm",
          "border border-surface-light focus:border-primary focus:outline-none placeholder:text-muted",
          "disabled:opacity-50"
        )}
      />
      <div className="flex justify-end">
        <Button variant="primary" size="md" onClick={onSubmit} loading={loading}>
          Save questions
        </Button>
      </div>
    </div>
  );
}

interface UrlPanelProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  loading: boolean;
}

function UrlPanel({ value, onChange, onSubmit, loading }: UrlPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      <Typography.Text size="sm" color="muted">
        Provide a URL that returns the same JSON array format as the paste tab. The browser fetches it directly.
      </Typography.Text>
      <InputField
        label="Questions URL"
        name="questionsUrl"
        placeholder="https://example.com/questions.json"
        value={value}
        onChange={onChange}
        disabled={loading}
      />
      <div className="flex justify-end">
        <Button variant="primary" size="md" onClick={onSubmit} loading={loading}>
          Fetch & Save
        </Button>
      </div>
    </div>
  );
}

interface BuilderPanelProps {
  questions: CreateQuestionInput[];
  onChange: (q: CreateQuestionInput[]) => void;
  onSubmit: () => void;
  loading: boolean;
  knownCategories: string[];
}

function BuilderPanel({ questions, onChange, onSubmit, loading, knownCategories }: BuilderPanelProps) {
  const datalistId = useId();
  function update(i: number, patch: Partial<CreateQuestionInput>) {
    onChange(questions.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  }
  function addQuestion() {
    onChange([
      ...questions,
      { text: "", answers: ["", ""], correctIndex: 0, category: "general", difficulty: "easy" },
    ]);
  }
  function removeQuestion(i: number) {
    if (questions.length === 1) return;
    onChange(questions.filter((_, idx) => idx !== i));
  }
  function updateAnswer(qi: number, ai: number, text: string) {
    const q = questions[qi];
    update(qi, { answers: q.answers.map((a, idx) => (idx === ai ? text : a)) });
  }
  function addAnswer(qi: number) {
    const q = questions[qi];
    if (q.answers.length >= 8) return;
    update(qi, { answers: [...q.answers, ""] });
  }
  function removeAnswer(qi: number, ai: number) {
    const q = questions[qi];
    if (q.answers.length <= 2) return;
    const newAnswers = q.answers.filter((_, idx) => idx !== ai);
    const newCorrect = ai === q.correctIndex ? 0 : ai < q.correctIndex ? q.correctIndex - 1 : q.correctIndex;
    update(qi, { answers: newAnswers, correctIndex: newCorrect });
  }

  return (
    <div className="flex flex-col gap-6">
      <datalist id={datalistId}>
        {knownCategories.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      {questions.map((q, qi) => (
        <div key={qi} className="flex flex-col gap-3 rounded-lg border border-surface-light p-4">
          <div className="flex items-center justify-between">
            <Typography.Text size="sm" weight="semibold">Question {qi + 1}</Typography.Text>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeQuestion(qi)}
              disabled={loading || questions.length === 1}
            >
              Remove
            </Button>
          </div>

          <InputField
            label="Question text"
            name={`q-${qi}-text`}
            placeholder="What does DOM stand for?"
            value={q.text}
            onChange={(v) => update(qi, { text: v })}
            disabled={loading}
          />

          <div className="flex flex-col gap-2">
            <Typography.Label size="sm">Answers (select the correct one)</Typography.Label>
            {q.answers.map((a, ai) => (
              <div key={ai} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`q-${qi}-correct`}
                  checked={ai === q.correctIndex}
                  onChange={() => update(qi, { correctIndex: ai })}
                  disabled={loading}
                  className="h-4 w-4 accent-primary"
                />
                <input
                  type="text"
                  value={a}
                  onChange={(e) => updateAnswer(qi, ai, e.target.value)}
                  placeholder={`Answer ${ai + 1}`}
                  disabled={loading}
                  className={cn(
                    "flex-1 rounded-lg px-3 py-2 bg-surface-light text-foreground text-sm",
                    "border border-surface-light focus:border-primary focus:outline-none",
                    "disabled:opacity-50"
                  )}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeAnswer(qi, ai)}
                  disabled={loading || q.answers.length <= 2}
                >
                  ✕
                </Button>
              </div>
            ))}
            <div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => addAnswer(qi)}
                disabled={loading || q.answers.length >= 8}
              >
                + Add answer
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Typography.Label size="sm">Category</Typography.Label>
              <input
                type="text"
                list={datalistId}
                value={q.category}
                onChange={(e) => update(qi, { category: e.target.value })}
                placeholder="e.g. javascript or my-new-topic"
                disabled={loading}
                className={cn(
                  "w-full rounded-lg px-3 py-2.5 bg-surface-light text-foreground text-sm",
                  "border border-surface-light focus:border-primary focus:outline-none",
                  "disabled:opacity-50"
                )}
              />
              <Typography.Text size="xs" color="muted">
                Type a new name to create a category, or pick an existing one.
              </Typography.Text>
            </div>
            <SelectField
              label="Difficulty"
              value={q.difficulty}
              onChange={(v) => update(qi, { difficulty: v as Difficulty })}
              options={difficulties}
              disabled={loading}
            />
          </div>
        </div>
      ))}

      <div className="flex items-center justify-between gap-2">
        <Button variant="outline" size="md" onClick={addQuestion} disabled={loading}>
          + Add another question
        </Button>
        <Button variant="primary" size="md" onClick={onSubmit} loading={loading}>
          Save questions
        </Button>
      </div>
    </div>
  );
}

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  disabled?: boolean;
}

function SelectField({ label, value, onChange, options, disabled }: SelectFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Typography.Label size="sm">{label}</Typography.Label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={cn(
          "w-full rounded-lg px-3 py-2.5 bg-surface-light text-foreground text-sm",
          "border border-surface-light focus:border-primary focus:outline-none",
          "disabled:opacity-50"
        )}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
