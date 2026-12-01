"use client";

import { AnimatePresence, m } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { t } from "@/content";

interface QuantityControlProps {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  min?: number;
  max?: number;
  variant?: "accent" | "muted";
  className?: string;
}

/** Счётчик «− 1 +». Число «подпрыгивает» при изменении. */
export function QuantityControl({
  value,
  onDecrement,
  onIncrement,
  min = 0,
  max = 50,
  variant = "accent",
  className,
}: QuantityControlProps) {
  const buttonClass = cn(
    "flex size-11 items-center justify-center rounded-xl transition-colors disabled:opacity-40",
    variant === "accent" ? "hover:bg-black/10" : "hover:bg-border",
  );

  return (
    <div
      className={cn(
        "flex items-center rounded-xl",
        variant === "accent" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
        className,
      )}
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={value <= min}
        aria-label={t.menu.decrease}
        className={buttonClass}
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <span className="sr-only" aria-live="polite" data-testid="qty">
        {value}
      </span>
      <span className="relative min-w-6 overflow-hidden text-center font-semibold tabular-nums" aria-hidden>
        <AnimatePresence mode="popLayout" initial={false}>
          <m.span
            key={value}
            className="inline-block"
            initial={{ y: -10, scale: 1.3, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 25 }}
          >
            {value}
          </m.span>
        </AnimatePresence>
      </span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={value >= max}
        aria-label={t.menu.increase}
        className={buttonClass}
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
