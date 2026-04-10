"use client";

import { StatRow } from "@/components/ui/stat-row";
import { cn } from "@/lib/utils";

interface DecisionBannerProps {
  decision: string;
  elapsedMs?: number;
}

export function DecisionBanner({ decision, elapsedMs }: DecisionBannerProps) {
  const upper = decision.toUpperCase();
  let action: "BUY" | "SELL" | "HOLD" = "HOLD";
  if (upper.includes("BUY") || decision.includes("bullish") || decision.includes("long")) action = "BUY";
  else if (upper.includes("SELL") || decision.includes("bearish") || decision.includes("short")) action = "SELL";

  const accentBorder =
    action === "BUY"
      ? "border-secondary shadow-[0_20px_50px_rgba(78,222,163,0.1)]"
      : action === "SELL"
        ? "border-tertiary shadow-[0_20px_50px_rgba(255,179,173,0.1)]"
        : "border-primary shadow-[0_20px_50px_rgba(173,198,255,0.1)]";

  const actionColor =
    action === "BUY"
      ? "text-secondary"
      : action === "SELL"
        ? "text-tertiary"
        : "text-primary";

  return (
    <div
      className={cn(
        "bg-surface-container-low p-8 rounded-lg border-t-4",
        accentBorder
      )}
    >
      <div className="flex items-center justify-between mb-8">
        <div className="text-[10px] font-headline font-bold uppercase tracking-[0.25em] text-on-surface-variant">
          Trader Execution Agent
        </div>
        <div className={cn("w-3 h-3 rounded-full", action === "BUY" ? "bg-secondary shadow-[0_0_10px_#4edea3]" : action === "SELL" ? "bg-tertiary shadow-[0_0_10px_#ffb3ad]" : "bg-primary shadow-[0_0_10px_#adc6ff]")} />
      </div>

      <div className="mb-8">
        <div className="text-[12px] font-headline text-on-surface-variant uppercase tracking-widest mb-1">
          Final Action
        </div>
        <div
          className={cn(
            "text-6xl font-headline font-black tracking-tighter",
            actionColor
          )}
        >
          {action}
        </div>
      </div>

      <div className="space-y-1 mb-8">
        <StatRow label="Status" value={action} />
        {elapsedMs !== undefined && (
          <StatRow
            label="Elapsed"
            value={`${(elapsedMs / 1000).toFixed(1)}s`}
          />
        )}
      </div>

      <div className="mb-6">
        <h4 className="text-[10px] font-headline font-bold uppercase tracking-widest text-on-surface-variant mb-3">
          Reasoning
        </h4>
        <div className="bg-surface-container p-4 rounded font-mono text-[11px] leading-relaxed text-on-surface-variant whitespace-pre-wrap max-h-60 overflow-auto">
          {decision}
        </div>
      </div>

      <button className="w-full h-14 bg-gradient-to-br from-primary to-primary-container text-on-primary font-headline font-black uppercase tracking-widest text-sm rounded shadow-[0_0_15px_rgba(173,198,255,0.3)] hover:opacity-90 active:scale-[0.98] transition-all">
        Commit Transaction
      </button>
    </div>
  );
}
