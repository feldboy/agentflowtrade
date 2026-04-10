"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { MaterialIcon } from "@/components/shell/material-icon";
import { cn } from "@/lib/utils";
import type { AnalystReport } from "@/lib/types";

interface AgentCardProps {
  agent: string;
  report: string | AnalystReport;
}

const AGENT_META: Record<
  string,
  { icon: string; label: string; accent: "primary" | "secondary" | "tertiary" | "none"; tone: "info" | "bullish" | "bearish" | "neutral" }
> = {
  market: { icon: "monitoring", label: "Technical Analyst", accent: "primary", tone: "info" },
  sentiment: { icon: "psychology", label: "Sentiment Agent", accent: "secondary", tone: "bullish" },
  news: { icon: "newspaper", label: "News Harvester", accent: "none", tone: "neutral" },
  fundamentals: { icon: "account_balance", label: "Fundamentals", accent: "tertiary", tone: "info" },
  risk: { icon: "security", label: "Risk Engine", accent: "tertiary", tone: "bearish" },
  trader: { icon: "bolt", label: "Trader Agent", accent: "secondary", tone: "info" },
  bull_researcher: { icon: "trending_up", label: "Bull Researcher", accent: "secondary", tone: "bullish" },
  bear_researcher: { icon: "trending_down", label: "Bear Researcher", accent: "tertiary", tone: "bearish" },
  fund_manager: { icon: "gavel", label: "Fund Manager", accent: "primary", tone: "info" },
};

export function AgentCard({ agent, report }: AgentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const meta =
    AGENT_META[agent] ?? {
      icon: "auto_awesome",
      label: agent.replace(/_/g, " "),
      accent: "none" as const,
      tone: "neutral" as const,
    };

  const reportStr =
    typeof report === "string" ? report : JSON.stringify(report, null, 2);

  const summary =
    typeof report === "string"
      ? report.slice(0, 180) + (report.length > 180 ? "…" : "")
      : `${meta.label} analysis complete`;

  return (
    <GlassCard
      accent={meta.accent}
      className="cursor-pointer hover:bg-surface-container transition-colors group"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start justify-between mb-4">
        <span
          className={cn(
            "font-headline uppercase tracking-widest text-[10px]",
            meta.accent === "secondary" && "text-secondary",
            meta.accent === "tertiary" && "text-tertiary",
            meta.accent === "primary" && "text-primary",
            meta.accent === "none" && "text-on-surface-variant"
          )}
        >
          {meta.label}
        </span>
        <MaterialIcon
          icon={meta.icon}
          className={cn(
            "transition-colors",
            meta.accent === "secondary" && "text-secondary/40 group-hover:text-secondary",
            meta.accent === "tertiary" && "text-tertiary/40 group-hover:text-tertiary",
            meta.accent === "primary" && "text-primary/40 group-hover:text-primary",
            meta.accent === "none" && "text-on-surface-variant/40 group-hover:text-on-surface-variant"
          )}
          size={20}
        />
      </div>
      {!expanded ? (
        <p className="text-sm text-on-surface-variant leading-relaxed line-clamp-3">
          {summary}
        </p>
      ) : (
        <pre className="text-[11px] font-mono text-on-surface-variant bg-surface-container p-3 rounded mt-2 overflow-auto max-h-72 whitespace-pre-wrap">
          {reportStr}
        </pre>
      )}
    </GlassCard>
  );
}
