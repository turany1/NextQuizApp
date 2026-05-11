import { cn } from "@/lib/utils";

interface SpinnerProps {
  size?: "sm" | "md" | "lg";
  color?: "primary" | "white" | "muted";
}

const sizeMap = { sm: "w-4 h-4", md: "w-6 h-6", lg: "w-8 h-8" };
const colorMap = {
  primary: "border-primary border-t-transparent",
  white: "border-white border-t-transparent",
  muted: "border-muted border-t-transparent",
};

export function Spinner({ size = "md", color = "primary" }: SpinnerProps) {
  return (
    <div
      className={cn("rounded-full border-2 animate-spin", sizeMap[size], colorMap[color])}
      role="status"
      aria-label="Loading"
    />
  );
}
