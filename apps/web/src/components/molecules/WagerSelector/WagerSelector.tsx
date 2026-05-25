"use client";

import { motion } from "framer-motion";
import { Typography } from "@/components/atoms/Typography/Typography";
import { cn } from "@/lib/utils";

type WagerValue = 1 | 2 | 3;

interface WagerSelectorProps {
  value: WagerValue;
  bank: number;
  basePoints: number;
  disabled?: boolean;
  onChange: (value: WagerValue) => void;
}

const options: { value: WagerValue; label: string; hint: string }[] = [
  { value: 1, label: "1×", hint: "Safe" },
  { value: 2, label: "2×", hint: "Risky" },
  { value: 3, label: "3×", hint: "All-in" },
];

export function WagerSelector({ value, bank, basePoints, disabled, onChange }: WagerSelectorProps) {
  const stake = basePoints * value;
  const canAfford = bank >= stake;

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-surface-light bg-surface/60 p-4">
      <div className="flex items-center justify-between">
        <Typography.Text size="sm" weight="semibold">
          Confidence wager
        </Typography.Text>
        <Typography.Text size="xs" color="muted">
          Win <span className="text-correct font-semibold">+{stake}</span> · Lose{" "}
          <span className="text-wrong font-semibold">−{stake}</span>
        </Typography.Text>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {options.map((opt) => {
          const active = opt.value === value;
          const optStake = basePoints * opt.value;
          const affordable = bank >= optStake;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={disabled || !affordable}
              onClick={() => onChange(opt.value)}
              className={cn(
                "relative flex flex-col items-center gap-0.5 rounded-md border px-3 py-2 transition-colors",
                "disabled:cursor-not-allowed disabled:opacity-40",
                active
                  ? "border-primary bg-primary/15 text-foreground"
                  : "border-surface-light bg-transparent text-muted hover:border-primary/60 hover:text-foreground"
              )}
            >
              {active && (
                <motion.span
                  layoutId="wager-active"
                  className="absolute inset-0 -z-0 rounded-md border-2 border-primary"
                  transition={{ type: "spring", duration: 0.4 }}
                />
              )}
              <span className="relative z-10 text-lg font-bold tabular-nums">{opt.label}</span>
              <span className="relative z-10 text-xs">{opt.hint}</span>
            </button>
          );
        })}
      </div>

      {!canAfford && (
        <Typography.Text size="xs" className="text-wrong">
          Not enough in the bank for this wager.
        </Typography.Text>
      )}
    </div>
  );
}
