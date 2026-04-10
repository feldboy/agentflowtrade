import { cn } from "@/lib/utils";

type Tone = "bullish" | "bearish" | "neutral" | "volatile" | "info";

const TONE_STYLES: Record<Tone, string> = {
  bullish: "bg-secondary/10 text-secondary",
  bearish: "bg-tertiary/10 text-tertiary",
  neutral: "bg-on-surface-variant/10 text-on-surface-variant",
  volatile: "bg-error/10 text-error",
  info: "bg-primary/10 text-primary",
};

interface StatusChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function StatusChip({
  tone = "info",
  className,
  children,
  ...props
}: StatusChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full",
        TONE_STYLES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
