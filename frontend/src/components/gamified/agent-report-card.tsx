"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AgentAvatar, type AgentTone } from "./agent-avatar";
import { XpBar } from "./xp-bar";
import { AchievementBadge, type BadgeVariant } from "./achievement-badge";
import { FormattedReport } from "./formatted-report";
import { MaterialIcon } from "@/components/shell/material-icon";
import { cn } from "@/lib/utils";
import type { AnalystReport } from "@/lib/types";

interface AgentReportCardProps {
  agent: string;
  report: string | AnalystReport;
  index?: number;
}

const AGENT_META: Record<
  string,
  {
    icon: string;
    label: string;
    tone: AgentTone;
    desc: string;
  }
> = {
  market: { icon: "monitoring", label: "Technical Analyst", tone: "primary", desc: "Price patterns & indicators" },
  sentiment: { icon: "psychology", label: "Sentiment Agent", tone: "secondary", desc: "Social signals & mood" },
  news: { icon: "newspaper", label: "News Harvester", tone: "neutral", desc: "Breaking news & macro" },
  fundamentals: { icon: "account_balance", label: "Fundamentals", tone: "tertiary", desc: "On-chain & filings" },
  risk: { icon: "security", label: "Risk Engine", tone: "tertiary", desc: "Portfolio risk assessment" },
  trader: { icon: "bolt", label: "Trader Agent", tone: "secondary", desc: "Execution strategy" },
  bull_researcher: { icon: "trending_up", label: "Bull Researcher", tone: "secondary", desc: "Bullish thesis" },
  bear_researcher: { icon: "trending_down", label: "Bear Researcher", tone: "tertiary", desc: "Bearish thesis" },
  fund_manager: { icon: "gavel", label: "Fund Manager", tone: "primary", desc: "Final approval" },
};

function getSignal(report: string | AnalystReport): { label: string; tone: AgentTone } {
  if (typeof report === "object" && report.signal) {
    const s = report.signal.toLowerCase();
    if (s.includes("bull")) return { label: "Bullish", tone: "secondary" };
    if (s.includes("bear")) return { label: "Bearish", tone: "tertiary" };
    return { label: "Neutral", tone: "neutral" };
  }
  return { label: "Complete", tone: "primary" };
}

function getConfidence(report: string | AnalystReport): number {
  if (typeof report === "object" && report.confidence != null) {
    return Math.round(report.confidence * 100);
  }
  return 75;
}

function getBadges(report: string | AnalystReport): BadgeVariant[] {
  const badges: BadgeVariant[] = [];
  const conf = getConfidence(report);
  if (conf >= 85) badges.push("conviction");
  if (conf >= 70) badges.push("accuracy");
  return badges;
}

export function AgentReportCard({ agent, report, index = 0 }: AgentReportCardProps) {
  const [expanded, setExpanded] = useState(false);
  const meta =
    AGENT_META[agent] ?? {
      icon: "auto_awesome",
      label: agent.replace(/_/g, " "),
      tone: "neutral" as const,
      desc: "Agent analysis",
    };

  const signal = getSignal(report);
  const confidence = getConfidence(report);
  const badges = getBadges(report);
  const reportStr = typeof report === "string" ? report : JSON.stringify(report, null, 2);
  const summary =
    typeof report === "object" && report.summary
      ? report.summary
      : typeof report === "string"
        ? report.slice(0, 160) + (report.length > 160 ? "…" : "")
        : `${meta.label} analysis complete`;

  return (
    <motion.div
      className="bg-surface-container-low rounded-lg p-5 border border-outline-variant/10 hover:border-outline-variant/20 transition-all cursor-pointer group"
      onClick={() => setExpanded(!expanded)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      layout
    >
      {/* Top row: avatar + name + signal */}
      <div className="flex items-start gap-3 mb-3">
        <AgentAvatar
          icon={meta.icon}
          tone={meta.tone}
          confidence={confidence}
          size="sm"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-headline font-bold uppercase tracking-wider text-on-surface truncate">
              {meta.label}
            </span>
            <span
              className={cn(
                "shrink-0 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border",
                signal.tone === "secondary" && "bg-secondary/10 text-secondary border-secondary/20",
                signal.tone === "tertiary" && "bg-tertiary/10 text-tertiary border-tertiary/20",
                signal.tone === "primary" && "bg-primary/10 text-primary border-primary/20",
                signal.tone === "neutral" && "bg-surface-container text-on-surface-variant border-outline-variant/20"
              )}
            >
              {signal.label}
            </span>
          </div>
          <p className="text-[10px] text-on-surface-variant/60 mt-0.5">{meta.desc}</p>
        </div>
      </div>

      {/* Confidence bar */}
      <XpBar
        value={confidence}
        tone={meta.tone}
        label="Confidence"
        height={4}
        className="mb-3"
      />

      {/* Summary */}
      {!expanded && (
        <p className="text-[12px] text-on-surface-variant leading-relaxed line-clamp-2">
          {summary}
        </p>
      )}

      {/* Badges */}
      {badges.length > 0 && (
        <div className="flex gap-1.5 mt-3 flex-wrap">
          {badges.map((b) => (
            <AchievementBadge key={b} variant={b} />
          ))}
        </div>
      )}

      {/* Expanded report */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="mt-3 pt-3 border-t border-outline-variant/10">
              <div className="flex items-center gap-1.5 mb-3">
                <MaterialIcon icon="description" size={14} className="text-on-surface-variant/40" />
                <span className="text-[10px] font-headline font-bold uppercase tracking-widest text-on-surface-variant">
                  Full Report
                </span>
              </div>
              <FormattedReport content={reportStr} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
