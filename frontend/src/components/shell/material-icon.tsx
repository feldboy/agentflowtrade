import { cn } from "@/lib/utils";

interface MaterialIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  icon: string;
  filled?: boolean;
  size?: number;
}

export function MaterialIcon({
  icon,
  filled = false,
  size,
  className,
  style,
  ...props
}: MaterialIconProps) {
  return (
    <span
      className={cn("material-symbols-outlined", filled && "filled", className)}
      style={{ fontSize: size ? `${size}px` : undefined, ...style }}
      aria-hidden
      {...props}
    >
      {icon}
    </span>
  );
}
