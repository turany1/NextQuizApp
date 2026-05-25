"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@/components/atoms/Icon/Icon";
import { cn } from "@/lib/utils";

interface BankBadgeProps {
  bank: number;
  lastDelta?: number | null;
  className?: string;
}

export function BankBadge({ bank, lastDelta, className }: BankBadgeProps) {
  const deltaKey = lastDelta != null ? `${bank}-${lastDelta}` : "idle";
  const positive = (lastDelta ?? 0) > 0;
  const negative = (lastDelta ?? 0) < 0;

  return (
    <div
      className={cn(
        "relative inline-flex items-center gap-2 rounded-full bg-surface-light px-4 py-1.5",
        "border border-primary/40",
        className
      )}
    >
      <Icon name="trophy" size={16} className="text-primary" />
      <span className="text-sm font-medium text-muted">Bank</span>
      <motion.span
        key={bank}
        initial={{ scale: 1.25 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
        className="text-lg font-bold text-foreground tabular-nums"
      >
        {bank}
      </motion.span>

      <AnimatePresence>
        {lastDelta != null && lastDelta !== 0 && (
          <motion.span
            key={deltaKey}
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: 1, y: -18 }}
            exit={{ opacity: 0, y: -28 }}
            transition={{ duration: 0.9 }}
            className={cn(
              "pointer-events-none absolute -right-1 top-0 text-sm font-bold tabular-nums",
              positive && "text-correct",
              negative && "text-wrong"
            )}
          >
            {positive ? "+" : ""}
            {lastDelta}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
