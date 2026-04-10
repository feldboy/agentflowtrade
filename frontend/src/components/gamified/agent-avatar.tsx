"use client";

import { motion } from "framer-motion";
import { MaterialIcon } from "@/components/shell/material-icon";
import { cn } from "@/lib/utils";

export type AgentTone = "primary" | "secondary" | "tertiary" | "neutral";

interface AgentAvatarProps {
  icon: string;
  tone?: AgentTone;
  confidence?: number; // 0-100
  active?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: { outer: 36, inner: 28, icon: 14, ring: 2 },
  md: { outer: 48, inner: 36, icon: 18, ring: 3 },
  lg: { outer: 64, inner: 48, icon: 24, ring: 4 },
};

const TONE_COLORS: Record<AgentTone, { ring: string; bg: string; text: string; glow: string }> = {
  primary: {
    ring: "stroke-primary",
    bg: "bg-primary/10",
    text: "text-primary",
    glow: "shadow-[0_0_16px_rgba(173,198,255,0.3)]",
  },
  secondary: {
    ring: "stroke-secondary",
    bg: "bg-secondary/10",
    text: "text-secondary",
    glow: "shadow-[0_0_16px_rgba(78,222,163,0.3)]",
  },
  tertiary: {
    ring: "stroke-tertiary",
    bg: "bg-tertiary/10",
    text: "text-tertiary",
    glow: "shadow-[0_0_16px_rgba(255,179,173,0.3)]",
  },
  neutral: {
    ring: "stroke-on-surface-variant",
    bg: "bg-on-surface-variant/10",
    text: "text-on-surface-variant",
    glow: "",
  },
};

export function AgentAvatar({
  icon,
  tone = "primary",
  confidence = 0,
  active = false,
  size = "md",
  className,
}: AgentAvatarProps) {
  const s = SIZE_MAP[size];
  const colors = TONE_COLORS[tone];
  const circumference = (s.outer - s.ring) * Math.PI;
  const dashOffset = circumference - (confidence / 100) * circumference;

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: s.outer, height: s.outer }}
    >
      {/* SVG ring */}
      <svg
        className="absolute inset-0"
        width={s.outer}
        height={s.outer}
        viewBox={`0 0 ${s.outer} ${s.outer}`}
      >
        {/* Background track */}
        <circle
          cx={s.outer / 2}
          cy={s.outer / 2}
          r={(s.outer - s.ring) / 2}
          fill="none"
          className="stroke-surface-container-highest"
          strokeWidth={s.ring}
        />
        {/* Confidence fill */}
        <motion.circle
          cx={s.outer / 2}
          cy={s.outer / 2}
          r={(s.outer - s.ring) / 2}
          fill="none"
          className={colors.ring}
          strokeWidth={s.ring}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          transform={`rotate(-90 ${s.outer / 2} ${s.outer / 2})`}
        />
      </svg>

      {/* Inner circle */}
      <div
        className={cn(
          "rounded-full flex items-center justify-center transition-shadow duration-500",
          colors.bg,
          active && colors.glow
        )}
        style={{ width: s.inner, height: s.inner }}
      >
        <MaterialIcon icon={icon} className={colors.text} size={s.icon} />
      </div>

      {/* Active pulse ring */}
      {active && (
        <motion.div
          className={cn("absolute inset-0 rounded-full border", colors.ring.replace("stroke-", "border-"))}
          initial={{ opacity: 0.5, scale: 1 }}
          animate={{ opacity: 0, scale: 1.4 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
        />
      )}
    </div>
  );
}
