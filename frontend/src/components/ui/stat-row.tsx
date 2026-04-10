import { cn } from "@/lib/utils";

interface StatRowProps {
  label: string;
  value: React.ReactNode;
  className?: string;
  valueClassName?: string;
}

export function StatRow({
  label,
  value,
  className,
  valueClassName,
}: StatRowProps) {
  return (
    <div
      className={cn(
        "flex justify-between items-center py-2.5 border-b border-outline-variant/10 last:border-b-0",
        className
      )}
    >
      <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
        {label}
      </span>
      <span
        className={cn(
          "font-mono text-sm font-bold tabular-nums text-on-surface",
          valueClassName
        )}
      >
        {value}
      </span>
    </div>
  );
}
