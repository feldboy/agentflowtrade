"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SignalGauge } from "./signal-gauge";
import { FormattedReport } from "./formatted-report";
import { MaterialIcon } from "@/components/shell/material-icon";
import { cn } from "@/lib/utils";

interface DecisionRevealProps {
  decision: string;
  elapsedMs?: number;
  confidence?: number;
}

function parseAction(decision: string): "BUY" | "SELL" | "HOLD" {
  const upper = decision.toUpperCase();
  if (upper.includes("BUY") || decision.includes("bullish") || decision.includes("long"))
    return "BUY";
  if (upper.includes("SELL") || decision.includes("bearish") || decision.includes("short"))
    return "SELL";
  return "HOLD";
}

function estimateConfidence(decision: string): number {
  const match = decision.match(/confidence[:\s]*(\d+)/i);
  if (match) return parseInt(match[1], 10);
  const action = parseAction(decision);
  return action === "HOLD" ? 50 : 75;
}

const ACTION_STYLES = {
  BUY: {
    color: "text-secondary",
    bg: "bg-secondary/5",
    border: "border-secondary/30",
    glow: "shadow-[0_0_40px_rgba(78,222,163,0.15)]",
    icon: "rocket_launch",
  },
  SELL: {
    color: "text-tertiary",
    bg: "bg-tertiary/5",
    border: "border-tertiary/30",
    glow: "shadow-[0_0_40px_rgba(255,179,173,0.15)]",
    icon: "do_not_disturb",
  },
  HOLD: {
    color: "text-primary",
    bg: "bg-primary/5",
    border: "border-primary/30",
    glow: "shadow-[0_0_40px_rgba(173,198,255,0.15)]",
    icon: "pause_circle",
  },
};

export function DecisionReveal({
  decision,
  elapsedMs,
  confidence: confidenceProp,
}: DecisionRevealProps) {
  const [showReasoning, setShowReasoning] = useState(false);
  const action = parseAction(decision);
  const confidence = confidenceProp ?? estimateConfidence(decision);
  const styles = ACTION_STYLES[action];

  return (
    <motion.div
      className={cn(
        "rounded-xl p-6 border",
        styles.bg,
        styles.border,
        styles.glow
      )}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, type: "spring", bounce: 0.2 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <span className="text-[10px] font-headline font-bold uppercase tracking-[0.25em] text-on-surface-variant">
          Final Decision
        </span>
        <div className="flex items-center gap-2">
          <motion.div
            className={cn("w-2.5 h-2.5 rounded-full", action === "BUY" ? "bg-secondary" : action === "SELL" ? "bg-tertiary" : "bg-primary")}
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          {elapsedMs !== undefined && (
            <span className="text-[10px] font-mono text-on-surface-variant/60">
              {(elapsedMs / 1000).toFixed(1)}s
            </span>
          )}
        </div>
      </div>

      {/* Action + Gauge */}
      <div className="flex items-center justify-between gap-6 mb-6">
        <div className="flex-1">
          <motion.div
            className={cn("text-5xl font-headline font-black tracking-tighter", styles.color)}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            {action}
          </motion.div>
          <motion.div
            className="flex items-center gap-2 mt-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <MaterialIcon icon={styles.icon} className={styles.color} size={16} />
            <span className="text-[11px] text-on-surface-variant">
              {action === "BUY"
                ? "Execute long position"
                : action === "SELL"
                  ? "Close or short position"
                  : "Maintain current position"}
            </span>
          </motion.div>
        </div>

        <SignalGauge
          value={confidence}
          signal={action}
          size={120}
          label="Signal Score"
        />
      </div>

      {/* Reasoning toggle */}
      <button
        onClick={() => setShowReasoning(!showReasoning)}
        className="w-full flex items-center justify-between py-2.5 px-3 bg-surface-container/50 rounded text-[10px] font-headline font-bold uppercase tracking-widest text-on-surface-variant hover:text-on-surface transition-colors"
      >
        <span>Agent Reasoning</span>
        <MaterialIcon
          icon={showReasoning ? "expand_less" : "expand_more"}
          size={16}
        />
      </button>

      <AnimatePresence>
        {showReasoning && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-3">
              <FormattedReport content={decision} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CTA */}
      <motion.button
        className={cn(
          "w-full mt-5 h-12 font-headline font-black uppercase tracking-widest text-xs rounded-lg transition-all active:scale-[0.98]",
          action === "BUY"
            ? "bg-gradient-to-br from-secondary to-secondary-container text-on-secondary shadow-[0_0_20px_rgba(78,222,163,0.2)]"
            : action === "SELL"
              ? "bg-gradient-to-br from-tertiary to-tertiary-container text-on-tertiary shadow-[0_0_20px_rgba(255,179,173,0.2)]"
              : "bg-gradient-to-br from-primary to-primary-container text-on-primary shadow-[0_0_20px_rgba(173,198,255,0.2)]"
        )}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
      >
        {action === "HOLD" ? "Acknowledge & Monitor" : "Commit Transaction"}
      </motion.button>
    </motion.div>
  );
}
