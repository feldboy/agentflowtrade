"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MaterialIcon } from "@/components/shell/material-icon";
import { AgentAvatar } from "@/components/gamified/agent-avatar";
import { XpBar } from "@/components/gamified/xp-bar";
import { SignalGauge } from "@/components/gamified/signal-gauge";
import { AchievementBadge } from "@/components/gamified/achievement-badge";
import { cn } from "@/lib/utils";
import type { StepState } from "@/components/gamified/pipeline-step";

// TODO(backend): wire to a real /api/trades endpoint when implemented.
const mockTrades = [
  {
    id: "TXN_882910",
    asset: "ETH/USD",
    side: "LONG",
    result: "PROFIT" as const,
    roi: "+12.4%",
    expected: "+9.1%",
    actualRoi: "+12.42%",
    date: "2023-10-24 14:02:11",
    cycleStart: "14:00:00Z",
    cycleEnd: "14:02:11Z",
    auditId: "AUDIT_0492",
    maxDrawdown: "1.4%",
    speed: "142ms",
    confidence: 94,
    reasoning: {
      reports: [
        "RSI oversold on 15m timeframe (28.4). Strong support established at $1,780.",
        "On-chain data indicates significant whale accumulation in top 50 addresses over last 4 hours.",
        "Sentiment analysis (X/Reddit) showing 'Extreme Fear' — historical contrarian buy signal.",
      ],
      reportsTime: "14:00:05Z",
      debate: [
        { side: "bull" as const, text: "Volume profile supports a breakout. Order depth on Binance suggests liquidity grab complete." },
        { side: "bear" as const, text: "Macro headwinds remain. FED minutes at 16:00 could trigger volatility. High risk for long entry." },
        { side: "bull" as const, text: "Volatility is anticipated; stop-loss placed below $1,750 wick. RR ratio 3.4:1. Entry priority: HIGH." },
      ],
      debateTime: "14:00:30Z",
      risk: "Leverage capped at 3x due to impending high-impact news event. Position size adjusted to 4% of total portfolio. Liquidation point monitored via heart-beat protocol.",
      riskTime: "14:01:12Z",
      finalRationale: "Executing long position based on technical convergence and positive alpha signal from sentiment oscillators. Risk mitigation protocols have been verified and integrated into the execution engine. Target exit: $1,940.",
      finalTime: "14:01:55Z",
    },
  },
  {
    id: "TXN_882905",
    asset: "BTC/USD",
    side: "SHORT",
    result: "LOSS" as const,
    roi: "-2.1%",
    expected: "-1.0%",
    actualRoi: "-2.10%",
    date: "2023-10-23 09:15:44",
    cycleStart: "09:13:00Z",
    cycleEnd: "09:15:44Z",
    auditId: "AUDIT_0491",
    maxDrawdown: "3.8%",
    speed: "168ms",
    confidence: 62,
    reasoning: {
      reports: ["Resistance test at $35,200 failing. RSI divergence on 1h timeframe."],
      reportsTime: "09:13:05Z",
      debate: [
        { side: "bear" as const, text: "Distribution pattern visible. Whale wallets transferring to exchanges." },
        { side: "bull" as const, text: "Counter-signal: institutional volume rising. Risk of squeeze." },
      ],
      debateTime: "09:13:40Z",
      risk: "High volatility regime. Stop-loss tightened to 1.2%. Half-size position approved.",
      riskTime: "09:14:30Z",
      finalRationale: "Short executed against weakening momentum. Risk parameters honored despite contrarian volume signal.",
      finalTime: "09:15:10Z",
    },
  },
  {
    id: "TXN_882901",
    asset: "SOL/USD",
    side: "LONG",
    result: "PROFIT" as const,
    roi: "+5.8%",
    expected: "+4.2%",
    actualRoi: "+5.80%",
    date: "2023-10-22 22:50:01",
    cycleStart: "22:47:00Z",
    cycleEnd: "22:50:01Z",
    auditId: "AUDIT_0490",
    maxDrawdown: "0.9%",
    speed: "118ms",
    confidence: 81,
    reasoning: {
      reports: ["Breakout above 200-EMA confirmed. Volume expansion 240% above average."],
      reportsTime: "22:47:08Z",
      debate: [
        { side: "bull" as const, text: "Trend continuation setup. Risk/reward favorable at 4.1:1." },
        { side: "bear" as const, text: "Late entry concern. Acknowledge but secondary." },
      ],
      debateTime: "22:48:15Z",
      risk: "Standard 2x leverage. Position size 3.5% of portfolio.",
      riskTime: "22:49:00Z",
      finalRationale: "Momentum trade approved on confirmed breakout with disciplined risk sizing.",
      finalTime: "22:49:40Z",
    },
  },
  {
    id: "TXN_882890",
    asset: "NVDA/USD",
    side: "LONG",
    result: "PROFIT" as const,
    roi: "+18.2%",
    expected: "+11.0%",
    actualRoi: "+18.20%",
    date: "2023-10-21 16:11:10",
    cycleStart: "16:08:00Z",
    cycleEnd: "16:11:10Z",
    auditId: "AUDIT_0489",
    maxDrawdown: "0.6%",
    speed: "131ms",
    confidence: 97,
    reasoning: {
      reports: ["Earnings beat consensus. Forward guidance raised. AI demand cited explicitly."],
      reportsTime: "16:08:12Z",
      debate: [
        { side: "bull" as const, text: "Catalyst-driven setup. Multi-day continuation likely." },
        { side: "bear" as const, text: "Gap risk noted. Acknowledged via wider stop." },
      ],
      debateTime: "16:09:05Z",
      risk: "Conviction trade. 4x leverage authorized. Position 5% of portfolio.",
      riskTime: "16:10:10Z",
      finalRationale: "High-confidence earnings momentum trade. All signals aligned bullish.",
      finalTime: "16:10:45Z",
    },
  },
];

type ReasoningStep = {
  id: string;
  label: string;
  icon: string;
  tone: "primary" | "secondary" | "tertiary" | "neutral";
};

const REASONING_STEPS: ReasoningStep[] = [
  { id: "reports", label: "Analyst Reports", icon: "analytics", tone: "primary" },
  { id: "debate", label: "Bull/Bear Debate", icon: "forum", tone: "secondary" },
  { id: "risk", label: "Risk Assessment", icon: "security", tone: "tertiary" },
  { id: "decision", label: "Final Rationale", icon: "verified", tone: "primary" },
];

export default function TradesPage() {
  const [selectedId, setSelectedId] = useState(mockTrades[0].id);
  const selected = mockTrades.find((t) => t.id === selectedId) ?? mockTrades[0];

  return (
    <div className="px-8 py-8 max-w-[1600px] mx-auto">
      <div className="grid grid-cols-12 gap-6 h-[calc(100vh-8rem)]">
        {/* Left: trade history */}
        <section className="col-span-12 lg:col-span-5 flex flex-col gap-6 h-full">
          <div>
            <h2 className="text-3xl font-headline font-bold text-on-surface tracking-tight">
              Audit Repository
            </h2>
            <p className="text-sm text-on-surface-variant mt-1">
              Comprehensive historical record of autonomous execution cycles.
            </p>
          </div>

          {/* Filters */}
          <div className="bg-surface-container-low p-4 rounded-lg flex flex-wrap gap-3">
            <div className="flex-1 min-w-[140px] relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60">
                <MaterialIcon icon="search" size={16} />
              </span>
              <input
                className="w-full bg-surface-container border-none text-xs pl-9 py-2 focus:ring-1 focus:ring-primary outline-none rounded text-on-surface placeholder:text-on-surface-variant/40"
                placeholder="Search Asset"
                type="text"
              />
            </div>
            <select className="bg-surface-container border-none text-xs focus:ring-1 focus:ring-primary outline-none rounded text-on-surface-variant px-4 py-2">
              <option>Risk Profile</option>
              <option>Aggressive</option>
              <option>Neutral</option>
              <option>Defensive</option>
            </select>
          </div>

          {/* Trades list as cards */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {mockTrades.map((t, i) => {
              const active = t.id === selectedId;
              const profit = t.result === "PROFIT";
              return (
                <motion.div
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-lg cursor-pointer transition-all",
                    active
                      ? "bg-surface-container border border-primary/30 glow-primary"
                      : "bg-surface-container-low border border-outline-variant/10 hover:border-outline-variant/20"
                  )}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.3 }}
                >
                  <AgentAvatar
                    icon={profit ? "trending_up" : "trending_down"}
                    tone={profit ? "secondary" : "tertiary"}
                    confidence={t.confidence}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className={cn("font-mono text-sm font-bold", active ? "text-primary" : "text-on-surface")}>
                        {t.asset}
                      </span>
                      <span
                        className={cn(
                          "text-[10px] font-bold px-2 py-0.5 rounded-full",
                          profit ? "bg-secondary/10 text-secondary" : "bg-tertiary/10 text-tertiary"
                        )}
                      >
                        {t.result}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[10px] text-on-surface-variant/60">{t.side} · {t.date.split(" ")[0]}</span>
                      <span className={cn("font-mono text-xs font-bold", profit ? "text-secondary" : "text-tertiary")}>
                        {t.roi}
                      </span>
                    </div>
                    <XpBar
                      value={t.confidence}
                      tone={profit ? "secondary" : "tertiary"}
                      height={2}
                      showPercent={false}
                      className="mt-2"
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Right: reasoning deep dive */}
        <section className="col-span-12 lg:col-span-7 flex flex-col h-full bg-surface-container-low rounded-lg p-6 overflow-hidden relative">
          {/* Watermark */}
          <div className="absolute top-6 right-8 text-[4rem] font-black text-on-surface/[0.02] pointer-events-none select-none leading-none font-headline">
            {selected.auditId}
          </div>

          {/* Header */}
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-1 bg-primary/20 text-primary text-[10px] font-bold rounded uppercase font-mono">
                  {selected.id}
                </span>
                {selected.confidence >= 85 && <AchievementBadge variant="conviction" />}
                {selected.confidence >= 95 && <AchievementBadge variant="accuracy" />}
              </div>
              <h3 className="text-3xl font-headline font-bold text-on-surface tracking-tight">
                Reasoning Journey: {selected.asset}
              </h3>
              <p className="text-sm text-on-surface-variant font-mono mt-1">
                {selected.cycleStart} → {selected.cycleEnd}
              </p>
            </div>
            <SignalGauge
              value={selected.confidence}
              signal={selected.result === "PROFIT" ? (selected.side === "LONG" ? "BUY" : "SELL") : "HOLD"}
              size={100}
              label="Confidence"
            />
          </div>

          {/* Gamified reasoning timeline */}
          <div className="flex-1 overflow-y-auto pr-4 space-y-1 relative">
            {REASONING_STEPS.map((step, idx) => {
              const state: StepState = "complete";
              const isLast = idx === REASONING_STEPS.length - 1;

              return (
                <motion.div
                  key={step.id}
                  className="relative flex gap-4"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.12, duration: 0.4 }}
                >
                  {/* Connector column */}
                  <div className="flex flex-col items-center">
                    <AgentAvatar
                      icon={step.icon}
                      tone={step.tone}
                      confidence={state === "complete" ? 100 : 0}
                      size="sm"
                    />
                    {!isLast && (
                      <div className="w-px flex-1 min-h-[16px] mt-1 bg-secondary/30" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 pb-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-headline font-bold uppercase tracking-wider text-on-surface">
                        {step.label}
                      </span>
                      <span className="text-[10px] font-mono text-on-surface-variant/50">
                        {step.id === "reports" && selected.reasoning.reportsTime}
                        {step.id === "debate" && selected.reasoning.debateTime}
                        {step.id === "risk" && selected.reasoning.riskTime}
                        {step.id === "decision" && selected.reasoning.finalTime}
                      </span>
                    </div>

                    <div className="bg-surface-container rounded-lg p-4 border border-outline-variant/10">
                      {step.id === "reports" && (
                        <div className="text-xs text-on-surface-variant space-y-2 leading-relaxed">
                          {selected.reasoning.reports.map((r, i) => (
                            <p key={i}>• {r}</p>
                          ))}
                        </div>
                      )}
                      {step.id === "debate" && (
                        <div className="space-y-2.5 text-[12px]">
                          {selected.reasoning.debate.map((d, i) => (
                            <div key={i} className="flex gap-3 items-start">
                              <div className={cn(
                                "w-6 h-6 rounded grid place-items-center shrink-0 border",
                                d.side === "bull"
                                  ? "bg-secondary/10 border-secondary/20"
                                  : "bg-tertiary/10 border-tertiary/20"
                              )}>
                                <MaterialIcon
                                  icon={d.side === "bull" ? "trending_up" : "trending_down"}
                                  className={d.side === "bull" ? "text-secondary" : "text-tertiary"}
                                  size={12}
                                />
                              </div>
                              <p className="text-on-surface leading-relaxed">{d.text}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      {step.id === "risk" && (
                        <div className="bg-tertiary/5 p-3 border-l-2 border-tertiary rounded-r">
                          <p className="text-xs text-on-surface-variant italic leading-relaxed">
                            &ldquo;{selected.reasoning.risk}&rdquo;
                          </p>
                        </div>
                      )}
                      {step.id === "decision" && (
                        <div>
                          <p className="text-sm text-on-surface leading-relaxed mb-3">
                            {selected.reasoning.finalRationale}
                          </p>
                          <div className="flex gap-2 flex-wrap">
                            <span className="bg-surface-container-low px-3 py-1 rounded text-[10px] text-on-surface-variant/60 font-mono">
                              AUTH: ALPHA_CORE_v2.1
                            </span>
                            <span className="bg-surface-container-low px-3 py-1 rounded text-[10px] text-on-surface-variant/60 font-mono">
                              KEY: RSA_ENCRYPTED_SIGNATURE
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Footer stats */}
          <div className="mt-6 pt-6 border-t border-outline-variant/20 grid grid-cols-4 gap-4">
            <MetricChip label="Max Drawdown" value={selected.maxDrawdown} />
            <MetricChip label="Execution Speed" value={selected.speed} />
            <MetricChip label="Actual ROI" value={selected.actualRoi} tone={selected.result === "PROFIT" ? "secondary" : "tertiary"} />
            <MetricChip label="Expected ROI" value={selected.expected} />
          </div>
        </section>
      </div>
    </div>
  );
}

function MetricChip({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "secondary" | "tertiary";
}) {
  return (
    <div className="bg-surface-container-high/40 p-3 rounded">
      <span className="block text-[9px] text-on-surface-variant/60 uppercase tracking-widest mb-1">
        {label}
      </span>
      <span
        className={cn(
          "text-sm font-mono",
          tone === "secondary" && "text-secondary",
          tone === "tertiary" && "text-tertiary",
          !tone && "text-on-surface"
        )}
      >
        {value}
      </span>
    </div>
  );
}
