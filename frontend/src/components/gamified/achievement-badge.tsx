"use client";

import { cn } from "@/lib/utils";
import { MaterialIcon } from "@/components/shell/material-icon";

export type BadgeVariant = "conviction" | "consensus" | "contrarian" | "speed" | "accuracy";

const BADGE_CONFIG: Record<BadgeVariant, { icon: string; label: string; style: string }> = {
  conviction: {
    icon: "local_fire_department",
    label: "High Conviction",
    style: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  },
  consensus: {
    icon: "handshake",
    label: "Consensus",
    style: "bg-primary/10 text-primary border-primary/20",
  },
  contrarian: {
    icon: "shuffle",
    label: "Contrarian",
    style: "bg-purple-400/10 text-purple-400 border-purple-400/20",
  },
  speed: {
    icon: "bolt",
    label: "Speed",
    style: "bg-cyan-400/10 text-cyan-400 border-cyan-400/20",
  },
  accuracy: {
    icon: "target",
    label: "Accurate",
    style: "bg-secondary/10 text-secondary border-secondary/20",
  },
};

interface AchievementBadgeProps {
  variant: BadgeVariant;
  className?: string;
}

export function AchievementBadge({ variant, className }: AchievementBadgeProps) {
  const config = BADGE_CONFIG[variant];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
        config.style,
        className
      )}
      title={config.label}
    >
      <MaterialIcon icon={config.icon} size={12} />
      {config.label}
    </span>
  );
}
