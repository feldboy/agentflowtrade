"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { AgentTone } from "./agent-avatar";

interface XpBarProps {
  value: number; // 0–100
  tone?: AgentTone;
  label?: string;
  showPercent?: boolean;
  height?: number;
  className?: string;
}

const TONE_GRADIENT: Record<AgentTone, string> = {
  primary: "from-primary to-primary-container",
  secondary: "from-secondary to-secondary-container",
  tertiary: "from-tertiary to-tertiary-container",
  neutral: "from-on-surface-variant/60 to-on-surface-variant/30",
};

export function XpBar({
  value,
  tone = "primary",
  label,
  showPercent = true,
  height = 6,
  className,
}: XpBarProps) {
  const clampedValue = Math.max(0, Math.min(100, value));

  return (
    <div className={cn("space-y-1.5", className)}>
      {(label || showPercent) && (
        <div className="flex justify-between items-center">
          {label && (
            <span className="text-[10px] font-headline font-bold uppercase tracking-widest text-on-surface-variant">
              {label}
            </span>
          )}
          {showPercent && (
            <span className="text-[10px] font-mono font-bold text-on-surface tabular-nums">
              {Math.round(clampedValue)}%
            </span>
          )}
        </div>
      )}
      <div
        className="w-full bg-surface-container-highest rounded-full overflow-hidden"
        style={{ height }}
        role="progressbar"
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className={cn(
            "h-full rounded-full bg-gradient-to-r relative overflow-hidden",
            TONE_GRADIENT[tone]
          )}
          initial={{ width: 0 }}
          animate={{ width: `${clampedValue}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          {/* Shimmer overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent animate-[shimmer_2.5s_ease-in-out_infinite]" />
        </motion.div>
      </div>
    </div>
  );
}
