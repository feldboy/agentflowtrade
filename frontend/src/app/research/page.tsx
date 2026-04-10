"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AnalysisInput } from "@/components/analysis-input";
import { AgentReportCard } from "@/components/gamified/agent-report-card";
import { BattleArena } from "@/components/gamified/battle-arena";
import { DecisionReveal } from "@/components/gamified/decision-reveal";
import { PipelineTimeline, type PipelineStage } from "@/components/gamified/pipeline-timeline";
import { SignalGauge } from "@/components/gamified/signal-gauge";
import { AmbientScene } from "@/components/gamified/ambient-scene";
import { ConnectionStatus } from "@/components/connection-status";
import { MaterialIcon } from "@/components/shell/material-icon";
import { useAgentWebSocket, startAnalysis } from "@/lib/ws";
import type { AgentEvent } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { StepState } from "@/components/gamified/pipeline-step";

export default function ResearchPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [showSignalStream, setShowSignalStream] = useState(false);
  const { events, status, clearEvents } = useAgentWebSocket(sessionId);

  useEffect(() => {
    const last = events[events.length - 1];
    if (last && (last.event === "final_decision" || last.event === "error")) {
      setIsRunning(false);
    }
  }, [events]);

  // Auto-select the active stage
  useEffect(() => {
    const last = events[events.length - 1];
    if (!last) return;
    if (last.event === "analyst_complete") setSelectedStage("analysts");
    else if (last.event === "debate_round" || last.event === "debate_winner")
      setSelectedStage("debate");
    else if (last.event === "risk_review") setSelectedStage("risk");
    else if (last.event === "final_decision") setSelectedStage("decision");
  }, [events]);

  const handleAnalyze = async (ticker: string, date?: string) => {
    clearEvents();
    setIsRunning(true);
    setSelectedStage(null);
    try {
      const result = await startAnalysis(ticker, date);
      setSessionId(result.session_id);
    } catch {
      setIsRunning(false);
    }
  };

  // Parse events
  const analystReports = events.filter((e) => e.event === "analyst_complete");
  const debateRounds = events
    .filter((e) => e.event === "debate_round")
    .map((e) => e as AgentEvent & { event: "debate_round" });
  const debateWinner = events.find((e) => e.event === "debate_winner") as
    | (AgentEvent & { event: "debate_winner" })
    | undefined;
  const riskReview = events.find((e) => e.event === "risk_review");
  const finalDecision = events.find((e) => e.event === "final_decision") as
    | (AgentEvent & { event: "final_decision" })
    | undefined;
  const error = events.find((e) => e.event === "error") as
    | (AgentEvent & { event: "error" })
    | undefined;
  const pipelineStarted = events.find((e) => e.event === "pipeline_started") as
    | (AgentEvent & { event: "pipeline_started" })
    | undefined;

  // Compute pipeline stages
  const stages: PipelineStage[] = useMemo(() => {
    const getState = (hasData: boolean, isNext: boolean): StepState => {
      if (hasData) return "complete";
      if (isNext && isRunning) return "active";
      return "pending";
    };

    const hasAnalysts = analystReports.length > 0;
    const hasDebate = debateRounds.length > 0 || debateWinner != null;
    const hasRisk = riskReview != null;
    const hasDecision = finalDecision != null;

    const analystConf = analystReports.length > 0 ? 100 : 0;
    const debateConf = debateWinner ? 100 : debateRounds.length > 0 ? 60 : 0;

    return [
      {
        id: "analysts",
        label: "Analyst Team",
        icon: "analytics",
        tone: "primary" as const,
        state: getState(hasAnalysts && analystReports.length >= 2, isRunning && !hasAnalysts),
        confidence: analystConf,
      },
      {
        id: "debate",
        label: "Debate Arena",
        icon: "forum",
        tone: "secondary" as const,
        state: getState(debateWinner != null, hasAnalysts && !hasDebate && isRunning),
        confidence: debateConf,
      },
      {
        id: "risk",
        label: "Risk Assessment",
        icon: "security",
        tone: "tertiary" as const,
        state: getState(hasRisk, hasDebate && debateWinner != null && !hasRisk && isRunning),
        confidence: hasRisk ? 100 : 0,
      },
      {
        id: "decision",
        label: "Final Decision",
        icon: "verified",
        tone: "primary" as const,
        state: getState(hasDecision, hasRisk && !hasDecision && isRunning),
        confidence: hasDecision ? 100 : 0,
      },
    ];
  }, [analystReports, debateRounds, debateWinner, riskReview, finalDecision, isRunning]);

  // Determine active sentiment for 3D scene
  const sentiment = useMemo(() => {
    if (debateWinner?.winner === "bull") return "bullish" as const;
    if (debateWinner?.winner === "bear") return "bearish" as const;
    return "neutral" as const;
  }, [debateWinner]);

  // Render content for selected stage
  function renderStageContent(stage: PipelineStage) {
    switch (stage.id) {
      case "analysts":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {analystReports.map((e, i) => {
              if (e.event !== "analyst_complete") return null;
              return (
                <AgentReportCard
                  key={`${e.agent}-${i}`}
                  agent={e.agent}
                  report={e.report}
                  index={i}
                />
              );
            })}
            {analystReports.length === 0 && (
              <div className="col-span-2 text-center py-6 text-on-surface-variant/40 text-sm">
                Waiting for analyst reports…
              </div>
            )}
          </div>
        );
      case "debate":
        return (
          <BattleArena
            rounds={debateRounds}
            winner={debateWinner?.winner}
            reasoning={debateWinner?.reasoning}
          />
        );
      case "risk":
        if (riskReview && riskReview.event === "risk_review") {
          return (
            <AgentReportCard agent="risk" report={riskReview.report} />
          );
        }
        return (
          <div className="text-center py-6 text-on-surface-variant/40 text-sm">
            Risk agents processing…
          </div>
        );
      case "decision":
        if (finalDecision) {
          return (
            <DecisionReveal
              decision={finalDecision.decision}
              elapsedMs={finalDecision.elapsed_ms}
            />
          );
        }
        return (
          <div className="text-center py-6 text-on-surface-variant/40 text-sm">
            Awaiting final synthesis…
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <div className="relative px-8 py-8 space-y-6 max-w-[1600px] mx-auto min-h-[calc(100vh-4rem)]">
      {/* 3D Ambient background */}
      <AmbientScene sentiment={sentiment} />

      {/* Header */}
      <header className="relative z-10 flex items-end justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span
              className={cn(
                "text-[10px] px-2.5 py-1 font-mono rounded tracking-widest uppercase",
                isRunning
                  ? "bg-secondary/10 text-secondary border border-secondary/20"
                  : "bg-surface-container text-on-surface-variant"
              )}
            >
              {isRunning ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                  Mission Active
                </span>
              ) : (
                "Awaiting Mission"
              )}
            </span>
            {pipelineStarted?.ticker && (
              <span className="text-on-surface-variant/40 text-[10px] font-mono tracking-widest uppercase">
                Target: {pipelineStarted.ticker}
              </span>
            )}
          </div>
          <h1 className="font-headline text-4xl lg:text-5xl font-black tracking-tighter text-on-surface">
            Mission Control
          </h1>
          <p className="text-on-surface-variant mt-1 max-w-xl font-light text-sm">
            Multi-agent intelligence pipeline with real-time synthesis and gamified agent progression.
          </p>
        </div>
        <ConnectionStatus status={status} />
      </header>

      {/* Main grid */}
      <div className="relative z-10 grid grid-cols-12 gap-6">
        {/* Left: Analysis input + Pipeline timeline */}
        <aside className="col-span-12 lg:col-span-4 xl:col-span-3 space-y-5 lg:sticky lg:top-20 lg:self-start">
          <AnalysisInput onAnalyze={handleAnalyze} isRunning={isRunning} />

          <PipelineTimeline
            stages={stages}
            selectedId={selectedStage}
            onSelect={setSelectedStage}
            renderContent={() => null}
          />

          {/* Idle Decision placeholder or final gauge */}
          <div className="bg-surface-container-low rounded-lg p-6 flex flex-col items-center">
            {finalDecision ? (
              <SignalGauge
                value={75}
                signal={
                  finalDecision.decision.toUpperCase().includes("BUY")
                    ? "BUY"
                    : finalDecision.decision.toUpperCase().includes("SELL")
                      ? "SELL"
                      : "HOLD"
                }
                size={140}
                label="Signal Score"
              />
            ) : (
              <>
                <div className="text-[10px] font-headline font-bold uppercase tracking-[0.2em] text-on-surface-variant mb-2">
                  Signal Score
                </div>
                <div className="text-5xl font-headline font-black text-on-surface-variant/20 tabular-nums">
                  —
                </div>
                <p className="text-[11px] text-on-surface-variant/40 mt-2 text-center">
                  {isRunning ? "Agents computing…" : "Submit a ticker to begin"}
                </p>
              </>
            )}
          </div>
        </aside>

        {/* Right: Active content */}
        <main className="col-span-12 lg:col-span-8 xl:col-span-9 space-y-6">
          {/* Active stage content */}
          <AnimatePresence mode="wait">
            {selectedStage ? (
              <motion.section
                key={selectedStage}
                className="bg-surface-container-low/50 rounded-xl p-6 border border-outline-variant/10 backdrop-blur-sm"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center gap-2 mb-5">
                  <MaterialIcon
                    icon={stages.find((s) => s.id === selectedStage)?.icon ?? "info"}
                    className="text-primary"
                    size={20}
                  />
                  <h2 className="text-sm font-headline font-bold uppercase tracking-wider text-on-surface">
                    {stages.find((s) => s.id === selectedStage)?.label}
                  </h2>
                </div>
                {renderStageContent(
                  stages.find((s) => s.id === selectedStage) ?? stages[0]
                )}
              </motion.section>
            ) : (
              <motion.div
                className="bg-surface-container-low/30 rounded-xl p-16 text-center border border-outline-variant/5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <MaterialIcon
                  icon="rocket_launch"
                  className="text-on-surface-variant/10 mb-4"
                  size={48}
                />
                <h2 className="text-lg font-headline font-bold text-on-surface-variant/30 mb-2">
                  Select a Pipeline Stage
                </h2>
                <p className="text-sm text-on-surface-variant/20 max-w-md mx-auto">
                  Submit a ticker and click on any pipeline step to view detailed
                  agent output, debate transcripts, and the final decision.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error banner */}
          {error && (
            <motion.div
              className="bg-tertiary/10 border border-tertiary/30 text-tertiary p-4 rounded-lg text-sm flex items-start gap-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <MaterialIcon icon="error" size={18} />
              <div>
                <strong className="font-bold uppercase tracking-widest text-[10px] block mb-1">
                  Pipeline Error
                </strong>
                {error.message}
              </div>
            </motion.div>
          )}

          {/* Signal stream (collapsible) */}
          <section>
            <button
              onClick={() => setShowSignalStream(!showSignalStream)}
              className="flex items-center gap-2 text-[10px] font-headline font-bold uppercase tracking-[0.2em] text-on-surface-variant hover:text-on-surface transition-colors mb-2"
            >
              <MaterialIcon
                icon={showSignalStream ? "expand_less" : "terminal"}
                size={14}
              />
              Signal Stream
              {events.length > 0 && (
                <span className="bg-surface-container px-2 py-0.5 rounded text-[9px] font-mono tabular-nums">
                  {events.length}
                </span>
              )}
            </button>
            <AnimatePresence>
              {showSignalStream && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="bg-surface-container-lowest rounded-lg p-4 max-h-48 overflow-auto">
                    <div className="space-y-1 font-mono text-[11px]">
                      {events.length === 0 && (
                        <p className="text-on-surface-variant/30">No signals yet.</p>
                      )}
                      {events.map((e, i) => (
                        <div key={i} className="flex gap-3 text-on-surface-variant">
                          <span className="text-on-surface-variant/30 tabular-nums">
                            {String(i + 1).padStart(3, "0")}
                          </span>
                          <span className="text-primary uppercase tracking-wider">
                            [{e.event}]
                          </span>
                          <span className="truncate">{summarizeEvent(e)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </main>
      </div>
    </div>
  );
}

function summarizeEvent(e: AgentEvent): string {
  switch (e.event) {
    case "pipeline_started":
      return `${e.ticker}${e.date ? ` @ ${e.date}` : ""}`;
    case "analyst_complete":
      return `${e.agent} report ready`;
    case "debate_round":
      return `round ${e.round}`;
    case "debate_winner":
      return `winner: ${e.winner}`;
    case "risk_review":
      return "risk review complete";
    case "final_decision":
      return `decision in ${(e.elapsed_ms / 1000).toFixed(1)}s`;
    case "error":
      return e.message;
  }
}
