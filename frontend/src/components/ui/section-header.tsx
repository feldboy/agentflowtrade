import { cn } from "@/lib/utils";

interface SectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  live?: boolean;
}

export function SectionHeader({
  className,
  live,
  children,
  ...props
}: SectionHeaderProps) {
  return (
    <div className={cn("flex items-center gap-3", className)} {...props}>
      {live && (
        <span className="w-2 h-2 rounded-full bg-secondary animate-pulse shadow-[0_0_8px_currentColor] text-secondary" />
      )}
      <h3 className="text-[10px] font-headline font-bold uppercase tracking-[0.2em] text-on-surface-variant">
        {children}
      </h3>
    </div>
  );
}
