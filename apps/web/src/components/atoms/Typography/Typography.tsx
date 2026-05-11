import { cn } from "@/lib/utils";

interface HeadingProps {
  as?: "h1" | "h2" | "h3" | "h4";
  size?: "xl" | "lg" | "md" | "sm";
  color?: "default" | "primary" | "muted";
  children: React.ReactNode;
  className?: string;
}

interface TextProps {
  size?: "lg" | "md" | "sm" | "xs";
  color?: "default" | "primary" | "muted";
  weight?: "normal" | "medium" | "semibold" | "bold";
  children: React.ReactNode;
  className?: string;
}

interface LabelProps {
  size?: "md" | "sm" | "xs";
  htmlFor?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

const headingSizeMap = {
  xl: "text-3xl font-bold",
  lg: "text-2xl font-bold",
  md: "text-xl font-semibold",
  sm: "text-lg font-semibold",
};

const textSizeMap = { lg: "text-lg", md: "text-base", sm: "text-sm", xs: "text-xs" };
const textWeightMap = {
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
  bold: "font-bold",
};
const colorMap = {
  default: "text-foreground",
  primary: "text-primary",
  muted: "text-muted",
};
const labelSizeMap = { md: "text-base", sm: "text-sm", xs: "text-xs" };

function Heading({ as: Tag = "h2", size = "lg", color = "default", children, className }: HeadingProps) {
  return (
    <Tag className={cn(headingSizeMap[size], colorMap[color], className)}>{children}</Tag>
  );
}

function Text({ size = "md", color = "default", weight = "normal", children, className }: TextProps) {
  return (
    <p className={cn(textSizeMap[size], textWeightMap[weight], colorMap[color], className)}>
      {children}
    </p>
  );
}

function Label({ size = "sm", htmlFor, required, children, className }: LabelProps) {
  return (
    <label htmlFor={htmlFor} className={cn(labelSizeMap[size], "font-medium text-foreground", className)}>
      {children}
      {required && <span className="text-wrong ml-1">*</span>}
    </label>
  );
}

export const Typography = { Heading, Text, Label };
