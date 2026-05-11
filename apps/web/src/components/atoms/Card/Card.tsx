import { cn } from "@/lib/utils";

interface CardProps {
  variant?: "default" | "elevated";
  padding?: "sm" | "md" | "lg";
  children: React.ReactNode;
  className?: string;
}

const paddingMap = { sm: "p-4", md: "p-6", lg: "p-8" };

export function Card({ variant = "default", padding = "md", children, className }: CardProps) {
  return (
    <div
      className={cn(
        "bg-surface rounded-xl",
        paddingMap[padding],
        variant === "elevated" && "ring-1 ring-white/10 shadow-xl shadow-black/40",
        className
      )}
    >
      {children}
    </div>
  );
}
