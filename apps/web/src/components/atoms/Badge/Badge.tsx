import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "primary" | "success" | "error" | "warning" | "outline";
type BadgeSize = "sm" | "md";

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  className?: string;
}

const variantMap: Record<BadgeVariant, string> = {
  default: "bg-surface-light text-foreground",
  primary: "bg-primary text-background",
  success: "bg-correct/15 text-correct border border-correct/40",
  error: "bg-wrong/20 text-foreground border border-wrong/60",
  warning: "bg-surface-light text-foreground border border-muted/40",
  outline: "bg-transparent border border-surface-light text-muted",
};

const sizeMap: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-3 py-1 text-sm",
};

export function Badge({ variant = "default", size = "md", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium",
        variantMap[variant],
        sizeMap[size],
        className
      )}
    >
      {children}
    </span>
  );
}
