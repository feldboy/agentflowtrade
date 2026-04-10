"use client";

import { motion } from "framer-motion";
import { PipelineStep, type StepState } from "./pipeline-step";
import { XpBar } from "./xp-bar";
import type { AgentTone } from "./agent-avatar";

export interface PipelineStage {
  id: string;
  label: string;
  icon: string;
  tone: AgentTone;
  state: StepState;
  confidence?: number;
  timestamp?: string;
}

interface PipelineTimelineProps {
  stages: PipelineStage[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  renderContent: (stage: PipelineStage) => React.ReactNode;
}

export function PipelineTimeline({
  stages,
  selectedId,
  onSelect,
  renderContent,
}: PipelineTimelineProps) {
  const completedCount = stages.filter((s) => s.state === "complete").length;
  const totalProgress = stages.length > 0 ? (completedCount / stages.length) * 100 : 0;

  return (
    <div className="space-y-5">
      {/* Mission progress header */}
      <motion.div
        className="bg-surface-container-low rounded-lg p-4"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-headline font-bold uppercase tracking-[0.2em] text-on-surface-variant">
            Mission Progress
          </span>
          <span className="text-[10px] font-mono text-on-surface-variant tabular-nums">
            {completedCount}/{stages.length} COMPLETE
          </span>
        </div>
        <XpBar
          value={totalProgress}
          tone="secondary"
          showPercent={false}
          height={4}
        />
      </motion.div>

      {/* Steps */}
      <div>
        {stages.map((stage, i) => (
          <PipelineStep
            key={stage.id}
            label={stage.label}
            icon={stage.icon}
            tone={stage.tone}
            state={stage.state}
            confidence={stage.confidence}
            timestamp={stage.timestamp}
            isLast={i === stages.length - 1}
            selected={selectedId === stage.id}
            onClick={() => onSelect(stage.id)}
          >
            {renderContent(stage)}
          </PipelineStep>
        ))}
      </div>
    </div>
  );
}
