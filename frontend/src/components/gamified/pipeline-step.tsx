"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AgentAvatar, type AgentTone } from "./agent-avatar";
import { cn } from "@/lib/utils";

export type StepState = "pending" | "active" | "complete" | "error";

interface PipelineStepProps {
  label: string;
  icon: string;
  tone?: AgentTone;
  state: StepState;
  confidence?: number;
  timestamp?: string;
  isLast?: boolean;
  selected?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}

const STATE_BADGE: Record<StepState, { label: string; style: string }> = {
  pending: { label: "STANDBY", style: "text-on-surface-variant/40 bg-surface-container" },
  active: { label: "PROCESSING", style: "text-primary bg-primary/10 animate-pulse" },
  complete: { label: "VERIFIED", style: "text-secondary bg-secondary/10" },
  error: { label: "ERROR", style: "text-tertiary bg-tertiary/10" },
};

export function PipelineStep({
  label,
  icon,
  tone = "primary",
  state,
  confidence,
  timestamp,
  isLast = false,
  selected = false,
  onClick,
  children,
}: PipelineStepProps) {
  const badge = STATE_BADGE[state];

  return (
    <div className="relative flex gap-4">
      {/* Connector + Avatar column */}
      <div className="flex flex-col items-center">
        <AgentAvatar
          icon={icon}
          tone={state === "error" ? "tertiary" : state === "complete" ? "secondary" : tone}
          confidence={state === "complete" ? (confidence ?? 100) : state === "active" ? 50 : 0}
          active={state === "active"}
          size="md"
        />
        {!isLast && (
          <div
            className={cn(
              "w-px flex-1 min-h-[32px] mt-2 transition-colors duration-700",
              state === "complete" ? "bg-secondary/40" : "bg-outline-variant/20"
            )}
          />
        )}
      </div>

      {/* Content */}
      <motion.div
        className={cn(
          "flex-1 pb-6 cursor-pointer group",
          state === "pending" && "opacity-40"
        )}
        onClick={onClick}
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: state === "pending" ? 0.4 : 1, x: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center justify-between mb-1">
          <span
            className={cn(
              "text-xs font-headline font-bold uppercase tracking-wider transition-colors",
              selected ? "text-primary" : "text-on-surface group-hover:text-primary"
            )}
          >
            {label}
          </span>
          <div className="flex items-center gap-3">
            {timestamp && (
              <span className="text-[10px] font-mono text-on-surface-variant/50">
                {timestamp}
              </span>
            )}
            <span
              className={cn(
                "text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded",
                badge.style
              )}
            >
              {badge.label}
            </span>
          </div>
        </div>

        {confidence !== undefined && state !== "pending" && (
          <div className="flex items-center gap-2 mt-1 mb-2">
            <div className="flex-1 h-1 bg-surface-container-highest rounded-full overflow-hidden max-w-[120px]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-primary to-secondary"
                initial={{ width: 0 }}
                animate={{ width: `${confidence}%` }}
                transition={{ duration: 0.8, delay: 0.2 }}
              />
            </div>
            <span className="text-[10px] font-mono text-on-surface-variant tabular-nums">
              {confidence}%
            </span>
          </div>
        )}

        <AnimatePresence>
          {selected && children && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="mt-3 bg-surface-container-low rounded-lg p-4 border border-outline-variant/10">
                {children}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
