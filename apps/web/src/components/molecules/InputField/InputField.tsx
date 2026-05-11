import { Typography } from "@/components/atoms/Typography/Typography";
import { ErrorBadge } from "../ErrorBadge/ErrorBadge";
import { cn } from "@/lib/utils";

interface InputFieldProps {
  label: string;
  name: string;
  type?: "text" | "email" | "password";
  placeholder?: string;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  disabled?: boolean;
}

export function InputField({
  label,
  name,
  type = "text",
  placeholder,
  error,
  value,
  onChange,
  required,
  disabled,
}: InputFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Typography.Label htmlFor={name} required={required}>
        {label}
      </Typography.Label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={cn(
          "w-full rounded-lg px-3 py-2.5 bg-surface-light text-foreground",
          "border border-surface-light focus:border-primary focus:outline-none",
          "placeholder:text-muted transition-colors",
          disabled && "opacity-50 cursor-not-allowed",
          error && "border-wrong"
        )}
      />
      {error && <ErrorBadge message={error} />}
    </div>
  );
}
