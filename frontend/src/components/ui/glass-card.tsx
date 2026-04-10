import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: "primary" | "secondary" | "tertiary" | "none";
}

export function GlassCard({
  accent = "none",
  className,
  children,
  ...props
}: GlassCardProps) {
  const accentBorder = {
    primary: "border-l-2 border-primary",
    secondary: "border-l-2 border-secondary",
    tertiary: "border-l-2 border-tertiary",
    none: "",
  }[accent];

  return (
    <div
      className={cn(
        "bg-surface-container-low p-6 rounded-lg transition-all",
        "shadow-[0_8px_32px_-8px_rgba(0,0,0,0.15)]",
        accentBorder,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
