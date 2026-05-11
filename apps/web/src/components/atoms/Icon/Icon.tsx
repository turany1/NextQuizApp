import { Check, X, Trophy, RefreshCw, ArrowRight, Star } from "lucide-react";
import { cn } from "@/lib/utils";

type IconName = "check" | "x" | "trophy" | "refresh" | "arrow-right" | "star";

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

const icons: Record<IconName, React.ComponentType<{ size?: number; className?: string }>> = {
  check: Check,
  x: X,
  trophy: Trophy,
  refresh: RefreshCw,
  "arrow-right": ArrowRight,
  star: Star,
};

export function Icon({ name, size = 20, className }: IconProps) {
  const LucideIcon = icons[name];
  return <LucideIcon size={size} className={cn(className)} />;
}
