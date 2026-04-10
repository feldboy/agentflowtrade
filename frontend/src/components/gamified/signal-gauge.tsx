"use client";

import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface SignalGaugeProps {
  value: number; // 0–100
  signal?: "BUY" | "SELL" | "HOLD";
  label?: string;
  size?: number;
  className?: string;
}

function getGaugeColor(v: number): string {
  if (v < 30) return "var(--tertiary)";
  if (v < 60) return "var(--primary)";
  return "var(--secondary)";
}

function getGaugeGlow(v: number): string {
  if (v < 30) return "drop-shadow(0 0 12px rgba(255,179,173,0.4))";
  if (v < 60) return "drop-shadow(0 0 12px rgba(173,198,255,0.4))";
  return "drop-shadow(0 0 12px rgba(78,222,163,0.4))";
}

export function SignalGauge({
  value,
  signal,
  label = "Confidence",
  size = 180,
  className,
}: SignalGaugeProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const motionValue = useMotionValue(0);
  const clamped = Math.max(0, Math.min(100, value));

  const strokeWidth = size * 0.07;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const dashOffset = useTransform(
    motionValue,
    [0, 100],
    [circumference, 0]
  );

  useEffect(() => {
    const controls = animate(motionValue, clamped, {
      duration: 1.5,
      ease: "easeOut",
      onUpdate: (v) => setDisplayValue(Math.round(v)),
    });
    return controls.stop;
  }, [clamped, motionValue]);

  const color = getGaugeColor(clamped);
  const glow = getGaugeGlow(clamped);

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="transform -rotate-90"
          style={{ filter: glow }}
        >
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--surface-container-highest)"
            strokeWidth={strokeWidth}
          />
          {/* Value */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            style={{ strokeDashoffset: dashOffset }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="font-headline font-black tabular-nums"
            style={{ fontSize: size * 0.22, color }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            {displayValue}
          </motion.span>
          {signal && (
            <motion.span
              className="font-headline font-bold uppercase tracking-widest"
              style={{ fontSize: size * 0.08, color }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              {signal}
            </motion.span>
          )}
        </div>
      </div>

      <span className="text-[10px] font-headline font-bold uppercase tracking-[0.2em] text-on-surface-variant">
        {label}
      </span>
    </div>
  );
}
