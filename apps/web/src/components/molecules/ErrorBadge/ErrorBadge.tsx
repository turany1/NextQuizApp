import { Badge } from "@/components/atoms/Badge/Badge";
import { Icon } from "@/components/atoms/Icon/Icon";

interface ErrorBadgeProps {
  message: string;
  visible?: boolean;
}

export function ErrorBadge({ message, visible = true }: ErrorBadgeProps) {
  if (!visible) return null;
  return (
    <Badge variant="error" size="sm" className="gap-1">
      <Icon name="x" size={12} />
      {message}
    </Badge>
  );
}
