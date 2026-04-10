"use client";

import { MaterialIcon } from "@/components/shell/material-icon";
import { SectionHeader } from "@/components/ui/section-header";
import { cn } from "@/lib/utils";

// TODO(backend): wire to a real /api/risk/{session_id} endpoint when implemented.
const mockRiskCase = {
  protocolId: "RX-7742-ALPHA",
  subject: "ETH/USD long position",
  timeline: [
    { label: "Analyst", icon: "analytics", state: "VERIFIED", active: false, done: true },
    { label: "Researcher", icon: "biotech", state: "CONFIRMED", active: false, done: true },
    { label: "Trader", icon: "query_stats", state: "EXECUTED", active: false, done: true },
    { label: "Risk Layer", icon: "security", state: "EVALUATING", active: true, done: false },
    { label: "Fund Manager", icon: "gavel", state: "PENDING", active: false, done: false },
  ],
  agents: [
    { name: "Aggressive AI", confidence: 94, tone: "tertiary" as const, summary: "Proposes 8x leverage with a 15% TP target. Argues current liquidity gap favors rapid expansion." },
    { name: "Neutral AI", confidence: 72, tone: "primary" as const, summary: "Supports position at 3x leverage. Predicts moderate volatility with mean reversion at $2,450." },
    { name: "Conservative AI", confidence: 41, tone: "secondary" as const, summary: "Recommends holding. Cites tail-risk in macroeconomic data releases scheduled for T+4h." },
  ],
  rules: [
    { name: "MAX_DRAWDOWN", limit: "< 2.0%", actual: "1.14%", pass: true },
    { name: "POSITION_LIMIT", limit: "5.0%", actual: "4.20%", pass: true },
    { name: "LEVERAGE_CAP", limit: "x5.0", actual: "x3.0", pass: true },
    { name: "LIQUIDITY_DEPTH", limit: "> $40M", actual: "$62M", pass: true },
    { name: "VOLATILITY_HALT", limit: "SIGMA 4.5", actual: "SIGMA 1.2", pass: false },
  ],
};

export default function RiskPage() {
  return (
    <div className="px-8 py-8 space-y-8 max-w-[1600px] mx-auto">
      <header className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="bg-secondary/10 text-secondary text-[10px] px-2 py-1 font-mono rounded tracking-widest uppercase">
              Protocol Level 04
            </span>
            <span className="text-on-surface-variant/40 text-[10px] font-mono tracking-widest uppercase">
              ID: {mockRiskCase.protocolId}
            </span>
          </div>
          <h1 className="font-headline text-5xl font-black text-on-surface tracking-tighter">
            Risk &amp; Compliance Terminal
          </h1>
          <p className="text-on-surface-variant mt-2 max-w-xl font-light">
            Final hierarchical validation layer for algorithmic execution of {mockRiskCase.subject}.
          </p>
        </div>
        <div className="flex gap-4 mb-2">
          <div className="text-right">
            <p className="text-on-surface-variant text-[10px] uppercase tracking-widest mb-1">Last Sync</p>
            <p className="font-mono text-primary text-sm">14:02:11.402 UTC</p>
          </div>
          <div className="w-px h-10 bg-outline-variant/30" />
          <div className="text-right">
            <p className="text-on-surface-variant text-[10px] uppercase tracking-widest mb-1">Latency</p>
            <p className="font-mono text-secondary text-sm">4ms</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-6">
        {/* Approval timeline */}
        <section className="col-span-12 bg-surface-container-low p-8 rounded-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-primary/20" />
          <SectionHeader className="mb-8">Chain of Custody / Approval Timeline</SectionHeader>
          <div className="flex justify-between items-start relative">
            <div className="absolute top-5 left-8 right-8 h-px bg-outline-variant/20 z-0" />
            {mockRiskCase.timeline.map((step) => (
              <div
                key={step.label}
                className={cn(
                  "relative z-10 flex flex-col items-center text-center w-32",
                  !step.active && !step.done && "opacity-40"
                )}
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded grid place-items-center mb-4",
                    step.active && "bg-surface-container-highest border border-primary shadow-[0_0_20px_rgba(173,198,255,0.2)]",
                    step.done && "bg-surface-container-highest border border-secondary/30 shadow-[0_0_15px_rgba(78,222,163,0.1)]",
                    !step.active && !step.done && "bg-surface-container-low border border-outline-variant"
                  )}
                >
                  <MaterialIcon
                    icon={step.icon}
                    className={cn(
                      step.active ? "text-primary" : step.done ? "text-secondary" : "text-on-surface-variant"
                    )}
                    filled={step.active}
                  />
                </div>
                <p
                  className={cn(
                    "text-[10px] font-headline uppercase font-bold tracking-widest",
                    step.active ? "text-primary" : "text-on-surface"
                  )}
                >
                  {step.label}
                </p>
                <p
                  className={cn(
                    "text-[9px] font-mono mt-1",
                    step.active && "text-primary animate-pulse",
                    step.done && "text-secondary",
                    !step.active && !step.done && "text-on-surface-variant"
                  )}
                >
                  {step.state}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Agent stance */}
        <section className="col-span-12 lg:col-span-8 bg-surface-container p-8 rounded-lg">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-headline text-xl font-bold text-on-surface tracking-tight">
              Agent Stance Comparison
            </h3>
            <div className="flex gap-2">
              <span className="w-2 h-2 rounded-full bg-tertiary" />
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span className="w-2 h-2 rounded-full bg-secondary" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {mockRiskCase.agents.map((a) => (
              <div
                key={a.name}
                className={cn(
                  "bg-surface-container-low p-6 rounded border-l-2",
                  a.tone === "tertiary" && "border-tertiary/40",
                  a.tone === "primary" && "border-primary/40",
                  a.tone === "secondary" && "border-secondary/40"
                )}
              >
                <p
                  className={cn(
                    "text-[10px] font-headline uppercase tracking-widest mb-4",
                    a.tone === "tertiary" && "text-tertiary",
                    a.tone === "primary" && "text-primary",
                    a.tone === "secondary" && "text-secondary"
                  )}
                >
                  {a.name}
                </p>
                <div className="mb-6">
                  <div className="text-4xl font-headline font-black text-on-surface mb-1 tabular-nums">
                    {a.confidence}
                    <span className="text-lg font-light">%</span>
                  </div>
                  <p className="text-[10px] text-on-surface-variant uppercase">Confidence Score</p>
                </div>
                <p className="text-sm leading-relaxed text-on-surface-variant font-light mb-4">
                  {a.summary}
                </p>
                <div className="h-1 bg-surface-container-highest w-full rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "h-full",
                      a.tone === "tertiary" && "bg-tertiary",
                      a.tone === "primary" && "bg-primary",
                      a.tone === "secondary" && "bg-secondary"
                    )}
                    style={{ width: `${a.confidence}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 pt-8 border-t border-outline-variant/10 flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span>CROSS-AGENT VARIANCE: 53.0%</span>
            <span className="text-primary">AGGREGATE SENTIMENT: MODERATE BULLISH</span>
          </div>
        </section>

        {/* Hard-Reg Engine */}
        <section className="col-span-12 lg:col-span-4 bg-surface-container-highest p-8 rounded-lg relative overflow-hidden">
          <div className="flex items-center gap-3 mb-8">
            <MaterialIcon icon="lock" className="text-tertiary-container" />
            <h3 className="font-headline text-lg font-bold text-on-surface uppercase tracking-tight">
              Hard-Reg Engine
            </h3>
          </div>
          <div className="space-y-3">
            {mockRiskCase.rules.map((r) => (
              <div
                key={r.name}
                className={cn(
                  "p-4 bg-background border border-outline-variant/30 font-mono rounded",
                  !r.pass && "opacity-50"
                )}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] text-on-surface-variant uppercase">{r.name}</span>
                  <span className={cn("text-[10px]", r.pass ? "text-secondary" : "text-on-surface-variant")}>
                    {r.pass ? "PASS" : "INACTIVE"}
                  </span>
                </div>
                <div className="text-sm text-on-surface">
                  {r.limit}{" "}
                  <span className="text-on-surface-variant/40 ml-2">ACTUAL: {r.actual}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <p className="text-[9px] font-mono text-tertiary-container/60 leading-tight">
              HARD_REG_V4.02 // BYPASS_RESTRICTED // ALL_RULES_VALIDATED
            </p>
          </div>
        </section>

        {/* Manager approval */}
        <section className="col-span-12 bg-surface-container p-10 rounded-lg border-t-2 border-primary shadow-[0_-20px_40px_rgba(173,198,255,0.05)]">
          <div className="flex flex-col md:flex-row gap-12">
            <div className="flex-1">
              <h3 className="font-headline text-2xl font-black text-on-surface mb-4">
                Final Verdict Reasoning
              </h3>
              <textarea
                className="w-full h-32 bg-surface-container-low border border-outline-variant/30 p-4 text-on-surface text-sm focus:ring-1 focus:ring-primary outline-none resize-none rounded"
                placeholder="Enter override or approval rationale here…"
                defaultValue="Automatic Risk Agents suggest a high-confidence entry. Hard-Reg engine confirms all safety parameters are met. Variance across agents is high, but skewed bullish."
              />
              <div className="flex gap-4 mt-6">
                <button className="flex-1 py-4 bg-gradient-to-br from-primary to-primary-container text-on-primary font-headline font-black text-sm tracking-widest uppercase shadow-[0_0_15px_rgba(173,198,255,0.3)] hover:opacity-90 transition-all active:scale-[0.98] rounded">
                  Approve Position
                </button>
                <button className="flex-1 py-4 border border-tertiary-container text-tertiary-container font-headline font-black text-sm tracking-widest uppercase hover:bg-tertiary-container/10 transition-all active:scale-[0.98] rounded">
                  Reject &amp; Abort
                </button>
              </div>
            </div>
            <div className="w-full md:w-80 flex flex-col gap-4">
              <div className="p-6 bg-surface-container-high rounded-lg">
                <p className="text-[10px] font-headline uppercase tracking-widest text-on-surface-variant mb-4">
                  Approval Credentials
                </p>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20 grid place-items-center border border-primary/30">
                    <MaterialIcon icon="account_circle" className="text-primary" size={28} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-on-surface">Pending Approver</p>
                    <p className="text-[10px] text-primary font-mono">SENIOR PM (LVL 5)</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-mono text-on-surface-variant">
                    <span>AUTH TOKEN</span>
                    <span className="text-on-surface">Valid</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-on-surface-variant">
                    <span>BIOMETRIC</span>
                    <span className="text-on-surface">Verified</span>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-tertiary/5 rounded-lg border border-tertiary/10">
                <div className="flex items-center gap-2 mb-2 text-tertiary">
                  <MaterialIcon icon="report" size={16} />
                  <p className="text-[10px] font-bold uppercase tracking-widest">Urgency</p>
                </div>
                <p className="text-[11px] text-tertiary/80 leading-snug">
                  Liquidity window closes in 04:12. Failure to approve will result in automatic cancellation.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
