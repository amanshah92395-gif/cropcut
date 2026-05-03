import { Sparkles } from "lucide-react";

interface PremiumBadgeProps {
  size?: "sm" | "md";
  className?: string;
  label?: string;
}

export function PremiumBadge({
  size = "md",
  className = "",
  label = "PRO",
}: PremiumBadgeProps) {
  const sizeClasses =
    size === "sm"
      ? "px-1.5 py-0.5 text-[9px] gap-0.5"
      : "px-2.5 py-1 text-[11px] gap-1";
  return (
    <span
      className={`inline-flex items-center font-bold tracking-widest rounded-full gradient-accent text-primary-foreground uppercase ${sizeClasses} ${className}`}
    >
      <Sparkles size={size === "sm" ? 8 : 10} strokeWidth={2.5} />
      {label}
    </span>
  );
}
