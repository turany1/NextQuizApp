import { cn } from "@/lib/utils";
import { Spinner } from "../Spinner/Spinner";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "correct" | "wrong";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
}

const variantMap: Record<ButtonVariant, string> = {
  primary: "bg-primary hover:bg-primary-dark text-background",
  secondary: "bg-surface-light hover:bg-surface text-foreground",
  outline: "border border-surface-light hover:border-primary text-foreground bg-transparent",
  ghost: "hover:bg-surface-light text-foreground bg-transparent",
  danger: "bg-wrong hover:bg-wrong/90 text-foreground",
  correct: "border-2 border-correct bg-correct/10 text-correct",
  wrong: "border-2 border-wrong bg-wrong/10 text-wrong",
};

const sizeMap: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2.5 text-base",
  lg: "px-6 py-3 text-lg",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled = false,
  children,
  onClick,
  type = "button",
  className,
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        variantMap[variant],
        sizeMap[size],
        fullWidth && "w-full",
        className
      )}
    >
      {loading && <Spinner size="sm" color="white" />}
      {children}
    </button>
  );
}
