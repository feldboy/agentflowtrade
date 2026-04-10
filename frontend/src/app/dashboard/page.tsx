"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchPortfolio } from "@/lib/ws";
import type { PortfolioData } from "@/lib/types";
import { SectionHeader } from "@/components/ui/section-header";
import { MaterialIcon } from "@/components/shell/material-icon";
import { AgentAvatar } from "@/components/gamified/agent-avatar";
import { XpBar } from "@/components/gamified/xp-bar";
import { cn } from "@/lib/utils";

// TODO(backend): wire this to a real /api/portfolio/equity-history endpoint.
const EQUITY_PATH = "M0,180 L100,160 L200,175 L300,130 L400,145 L500,80 L600,100 L700,40 L800,65 L900,20 L1000,10";

const ANALYST_TEAM = [
  { icon: "query_stats", name: "Technical Agent", state: "Analyzing", tone: "secondary" as const, confidence: 88 },
  { icon: "forum", name: "Sentiment Agent", state: "Report Generated", tone: "neutral" as const, confidence: 72 },
  { icon: "newspaper", name: "News Agent", state: "Data Fetching", tone: "primary" as const, confidence: 65 },
  { icon: "account_balance", name: "Fundamentals Agent", state: "Report Generated", tone: "neutral" as const, confidence: 81 },
];

const ACTIVITY_FEED = [
  { ts: "14:22:04", actor: "Trader Agent", text: "executed BUY order for 0.45 BTC at market.", dot: "bg-secondary" },
  { ts: "14:15:30", actor: "Sentiment Agent", text: "flagged 'Extremely Bullish' shift in social volume.", dot: "bg-primary-container" },
  { ts: "13:45:12", actor: "Risk Engine", text: "adjusted SL to $41,950 for BTC Long position.", dot: "bg-tertiary" },
  { ts: "12:30:00", actor: "System Core", text: "performed daily rebalance. All agents synchronized.", dot: "bg-outline" },
];

export default function DashboardPage() {
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchPortfolio()
      .then((data) => {
        if (!cancelled) setPortfolio(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message ?? "Failed to load portfolio");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const totalValue = portfolio?.total_value ?? 0;
  const cash = portfolio?.cash ?? 0;
  const positions = portfolio?.positions ?? [];
  const totalPnl = positions.reduce((acc, p) => acc + (p.pnl ?? 0), 0);

  return (
    <div className="px-8 py-8 space-y-8 max-w-[1600px] mx-auto">
      <header>
        <div className="flex items-center gap-3 mb-2">
          <span className="bg-secondary/10 text-secondary text-[10px] px-2 py-1 font-mono rounded tracking-widest uppercase">
            Live Sync
          </span>
          <span className="text-on-surface-variant/40 text-[10px] font-mono tracking-widest uppercase">
            Obsidian Lens
          </span>
        </div>
        <h1 className="font-headline text-5xl font-black tracking-tighter">
          Trading Dashboard
        </h1>
        <p className="text-on-surface-variant mt-2 max-w-2xl font-light">
          Real-time portfolio surveillance and autonomous agent coordination.
        </p>
      </header>

      <div className="grid grid-cols-12 gap-6">
        {/* Equity + positions (8 cols) */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {/* Equity card */}
          <section className="bg-surface-container-low rounded-lg p-6 relative overflow-hidden">
            <div className="flex justify-between items-start mb-8">
              <div>
                <SectionHeader className="mb-2">Portfolio Equity</SectionHeader>
                <div className="flex items-baseline gap-4">
                  <span className="text-4xl font-headline font-black text-on-surface tabular-nums">
                    ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className={cn("font-mono text-sm font-bold", totalPnl >= 0 ? "text-secondary" : "text-tertiary")}>
                    {totalPnl >= 0 ? "+" : ""}${totalPnl.toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                {["1D", "1W", "1M"].map((p, i) => (
                  <button
                    key={p}
                    className={cn(
                      "px-3 py-1 text-[10px] font-bold rounded-sm uppercase tracking-widest transition-all",
                      i === 1
                        ? "bg-primary text-on-primary"
                        : "bg-surface-container-highest text-on-surface hover:bg-primary/20"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            {/* Equity SVG (placeholder shape — TODO wire to history) */}
            <div className="h-64 relative">
              <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1000 200">
                <defs>
                  <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" />
                    <stop offset="100%" stopColor="transparent" />
                  </linearGradient>
                </defs>
                <path d={EQUITY_PATH} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
                <path d={`${EQUITY_PATH} V200 H0 Z`} fill="url(#chartGradient)" opacity="0.15" />
              </svg>
            </div>
            <div className="grid grid-cols-4 gap-4 mt-8 pt-6 border-t border-outline-variant/10">
              <Stat label="Cash" value={`$${cash.toLocaleString()}`} tone="default" />
              <Stat label="Open Positions" value={positions.length.toString()} tone="default" />
              <Stat label="Unrealized P&L" value={`${totalPnl >= 0 ? "+" : ""}$${totalPnl.toFixed(0)}`} tone={totalPnl >= 0 ? "secondary" : "tertiary"} />
              <Stat label="Win Rate" value="—" tone="default" />
            </div>
          </section>

          {/* Positions table */}
          <section className="bg-surface-container rounded-lg overflow-hidden">
            <div className="p-6 flex justify-between items-center">
              <SectionHeader>Active Positions</SectionHeader>
              <span className="text-[10px] font-mono text-on-surface-variant/60">
                {positions.length} ACTIVE
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-surface-container-low/50">
                  <tr>
                    {["Asset", "Status", "Avg Entry", "Current", "P&L", "Qty"].map((h) => (
                      <th
                        key={h}
                        className="px-6 py-4 text-[10px] uppercase tracking-widest text-on-surface-variant/60 font-bold"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10 tabular-nums text-sm">
                  {error && (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-tertiary text-xs">
                        Failed to load portfolio: {error}
                      </td>
                    </tr>
                  )}
                  {!error && positions.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-on-surface-variant/60 text-xs">
                        No open positions.
                      </td>
                    </tr>
                  )}
                  {positions.map((p) => {
                    const pnl = p.pnl ?? 0;
                    return (
                      <tr key={p.asset} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-bold">{p.asset}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-0.5 rounded-sm bg-secondary/15 text-secondary text-[10px] font-bold">
                            {p.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-on-surface-variant">
                          ${p.avg_entry_price.toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          {p.current_price != null ? `$${p.current_price.toLocaleString()}` : "—"}
                        </td>
                        <td className={cn("px-6 py-4", pnl >= 0 ? "text-secondary" : "text-tertiary")}>
                          {pnl >= 0 ? "+" : ""}${pnl.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-on-surface-variant">
                          {p.quantity}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right rail */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Gamified Analyst Team */}
          <section className="bg-surface-container-high rounded-lg p-6 border-l-2 border-primary shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <SectionHeader>Analyst Team</SectionHeader>
              <span className="flex items-center gap-1.5 px-2 py-1 bg-secondary/10 text-secondary text-[9px] font-bold rounded-sm border border-secondary/20">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                LIVE
              </span>
            </div>
            <div className="space-y-4">
              {ANALYST_TEAM.map((a, i) => (
                <motion.div
                  key={a.name}
                  className="bg-surface-container rounded-lg p-3 border border-outline-variant/10"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.35 }}
                >
                  <div className="flex items-center gap-3 mb-2.5">
                    <AgentAvatar
                      icon={a.icon}
                      tone={a.tone === "neutral" ? "primary" : a.tone}
                      confidence={a.confidence}
                      active={a.state === "Analyzing" || a.state === "Data Fetching"}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-headline font-bold uppercase truncate">
                          {a.name}
                        </span>
                        <span
                          className={cn(
                            "text-[9px] font-mono shrink-0 ml-2",
                            a.state === "Analyzing" || a.state === "Data Fetching"
                              ? "text-secondary"
                              : "text-on-surface-variant/60"
                          )}
                        >
                          {a.state}
                        </span>
                      </div>
                    </div>
                  </div>
                  <XpBar
                    value={a.confidence}
                    tone={a.tone === "neutral" ? "primary" : a.tone}
                    label="Confidence"
                    height={3}
                    showPercent
                  />
                </motion.div>
              ))}
            </div>
          </section>

          {/* Activity Feed */}
          <section className="bg-surface-container rounded-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <SectionHeader>Activity Feed</SectionHeader>
              <MaterialIcon icon="filter_list" className="text-on-surface-variant/60" size={18} />
            </div>
            <div className="space-y-5">
              {ACTIVITY_FEED.map((item, i) => (
                <motion.div
                  key={i}
                  className="relative pl-6 border-l border-outline-variant/20"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.3 }}
                >
                  <div className={cn("absolute -left-[4.5px] top-0 w-2 h-2 rounded-full", item.dot)} />
                  <div className="text-[10px] font-mono text-on-surface-variant/60 mb-1">{item.ts}</div>
                  <div className="text-xs">
                    <span className="text-primary font-medium">{item.actor}</span>{" "}
                    <span className="text-on-surface-variant">{item.text}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "default" | "secondary" | "tertiary";
}) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] text-on-surface-variant/60 uppercase font-headline font-bold tracking-widest">
        {label}
      </p>
      <p
        className={cn(
          "text-xl font-headline font-bold tabular-nums",
          tone === "secondary" && "text-secondary",
          tone === "tertiary" && "text-tertiary",
          tone === "default" && "text-on-surface"
        )}
      >
        {value}
      </p>
    </div>
  );
}
