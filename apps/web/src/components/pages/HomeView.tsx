"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Navbar } from "@/components/organisms/Navbar/Navbar";
import { Card } from "@/components/atoms/Card/Card";
import { Typography } from "@/components/atoms/Typography/Typography";
import { Badge } from "@/components/atoms/Badge/Badge";
import { Button } from "@/components/atoms/Button/Button";
import { Icon } from "@/components/atoms/Icon/Icon";
import { InputField } from "@/components/molecules/InputField/InputField";
import { Spinner } from "@/components/atoms/Spinner/Spinner";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import type { SessionMode } from "@modernjs/shared";

type Category = string;

const builtInLabels: Record<string, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  css: "CSS",
  html: "HTML",
  general: "General Web",
};

const builtInBlurbs: Record<string, string> = {
  javascript: "Core language, types, and async fundamentals.",
  typescript: "Static types, utility types, and inference.",
  css: "Layout, selectors, and modern features.",
  html: "Semantic markup and form basics.",
  general: "HTTP, browsers, and the web platform.",
};

function categoryLabel(slug: string): string {
  if (builtInLabels[slug]) return builtInLabels[slug];
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

function categoryBlurb(slug: string): string {
  return builtInBlurbs[slug] ?? "Custom quiz category.";
}

export function HomeView() {
  const router = useRouter();
  const { data: categories, isLoading } = trpc.questions.categories.useQuery();
  const createSession = trpc.sessions.create.useMutation();

  const [pickedCategory, setPickedCategory] = useState<Category | null>(null);
  const [playerName, setPlayerName] = useState("");
  const [mode, setMode] = useState<SessionMode>("classic");

  async function handleStart() {
    if (!pickedCategory) return;
    const result = await createSession.mutateAsync({
      playerName: playerName.trim() || undefined,
      category: pickedCategory,
      mode,
    });
    sessionStorage.setItem(
      `quiz_questions_${result.sessionId}`,
      JSON.stringify({ questions: result.questions, mode: result.mode, bankPoints: result.bankPoints })
    );
    router.push(`/quiz?session=${result.sessionId}`);
  }

  function closeModal() {
    if (createSession.isPending) return;
    setPickedCategory(null);
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="px-4 py-10">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Typography.Heading as="h1" size="xl" color="primary" className="mb-2">
                Quiz App
              </Typography.Heading>
              <Typography.Text color="muted">
                Pick a topic to test your knowledge.
              </Typography.Text>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="md" onClick={() => router.push("/create")}>
                Create Quiz
              </Button>
              <Button variant="outline" size="md" onClick={() => router.push("/leaderboard")}>
                Leaderboard
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Spinner size="lg" />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories?.map((c) => {
                const category = c.category;
                return (
                  <Card key={category} variant="elevated">
                    <div className="flex h-full flex-col gap-4">
                      <div className="flex items-start justify-between gap-2">
                        <Typography.Heading as="h2" size="md">
                          {categoryLabel(category)}
                        </Typography.Heading>
                        <Badge variant="outline" size="sm">
                          {c.count} {c.count === 1 ? "question" : "questions"}
                        </Badge>
                      </div>
                      <Typography.Text size="sm" color="muted" className="flex-1">
                        {categoryBlurb(category)}
                      </Typography.Text>
                      <Button
                        variant="primary"
                        size="md"
                        fullWidth
                        onClick={() => {
                          setPlayerName("");
                          setMode("classic");
                          setPickedCategory(category);
                        }}
                      >
                        Start
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <StartQuizModal
        open={pickedCategory !== null}
        category={pickedCategory}
        playerName={playerName}
        mode={mode}
        onModeChange={setMode}
        onNameChange={setPlayerName}
        onClose={closeModal}
        onConfirm={handleStart}
        loading={createSession.isPending}
      />
    </div>
  );
}

interface StartQuizModalProps {
  open: boolean;
  category: Category | null;
  playerName: string;
  mode: SessionMode;
  onModeChange: (m: SessionMode) => void;
  onNameChange: (v: string) => void;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
}

function StartQuizModal({
  open,
  category,
  playerName,
  mode,
  onModeChange,
  onNameChange,
  onClose,
  onConfirm,
  loading,
}: StartQuizModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && category && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-md"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
          >
            <Card variant="elevated" padding="lg">
              <div className="flex flex-col gap-5">
                <div>
                  <Typography.Heading as="h2" size="md" className="mb-1">
                    Start {categoryLabel(category)} Quiz
                  </Typography.Heading>
                  <Typography.Text size="sm" color="muted">
                    Enter your name to appear on the leaderboard, or leave blank to play anonymously.
                  </Typography.Text>
                </div>

                <ModePicker mode={mode} onChange={onModeChange} disabled={loading} />

                <InputField
                  label="Your Name (optional)"
                  name="playerName"
                  placeholder="Enter your name..."
                  value={playerName}
                  onChange={onNameChange}
                  disabled={loading}
                />

                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="md" onClick={onClose} disabled={loading}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="md" onClick={onConfirm} loading={loading}>
                    Start Quiz
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ModePickerProps {
  mode: SessionMode;
  onChange: (m: SessionMode) => void;
  disabled?: boolean;
}

const modeOptions: { value: SessionMode; label: string; description: string; icon: "trophy" | "refresh" }[] = [
  {
    value: "classic",
    label: "Classic",
    description: "One point per correct answer.",
    icon: "refresh",
  },
  {
    value: "wager",
    label: "Confidence Wager",
    description: "Bet 1×, 2× or 3× your confidence each question.",
    icon: "trophy",
  },
];

function ModePicker({ mode, onChange, disabled }: ModePickerProps) {
  return (
    <div className="flex flex-col gap-2">
      <Typography.Text size="sm" weight="semibold">
        Game Mode
      </Typography.Text>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {modeOptions.map((opt) => {
          const active = opt.value === mode;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={disabled}
              onClick={() => onChange(opt.value)}
              className={cn(
                "flex flex-col gap-1 rounded-lg border p-3 text-left transition-colors",
                "disabled:cursor-not-allowed disabled:opacity-50",
                active
                  ? "border-primary bg-primary/10"
                  : "border-surface-light hover:border-primary/60"
              )}
            >
              <div className="flex items-center gap-2">
                <Icon name={opt.icon} size={14} className={active ? "text-primary" : "text-muted"} />
                <Typography.Text size="sm" weight="semibold">
                  {opt.label}
                </Typography.Text>
              </div>
              <Typography.Text size="xs" color="muted">
                {opt.description}
              </Typography.Text>
            </button>
          );
        })}
      </div>
    </div>
  );
}
