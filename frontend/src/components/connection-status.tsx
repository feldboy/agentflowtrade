"use client";

import { cn } from "@/lib/utils";

interface ConnectionStatusProps {
  status: "connected" | "disconnected" | "reconnecting";
}

export function ConnectionStatus({ status }: ConnectionStatusProps) {
  const dot = {
    connected: "bg-secondary shadow-[0_0_10px_#4edea3]",
    disconnected: "bg-tertiary",
    reconnecting: "bg-primary animate-pulse",
  }[status];

  const label = {
    connected: "Online",
    disconnected: "Offline",
    reconnecting: "Reconnecting",
  }[status];

  return (
    <div className="flex items-center gap-2 text-[10px] font-headline uppercase tracking-widest text-on-surface-variant">
      <span className={cn("w-2 h-2 rounded-full", dot)} />
      <span>{label}</span>
    </div>
  );
}
