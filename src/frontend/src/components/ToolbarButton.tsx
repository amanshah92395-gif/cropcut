import { motion } from "motion/react";
import type { ReactNode } from "react";

interface ToolbarButtonProps {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  ocid?: string;
  variant?: "default" | "danger";
}

export function ToolbarButton({
  icon,
  label,
  onClick,
  active = false,
  disabled = false,
  ocid,
  variant = "default",
}: ToolbarButtonProps) {
  const colorClass = disabled
    ? "text-muted-foreground/40 cursor-not-allowed"
    : variant === "danger"
      ? active
        ? "text-destructive"
        : "text-muted-foreground hover:text-destructive"
      : active
        ? "text-primary"
        : "text-muted-foreground hover:text-foreground";

  return (
    <motion.button
      type="button"
      whileTap={disabled ? {} : { scale: 0.88 }}
      whileHover={disabled ? {} : { scale: 1.08 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      onClick={disabled ? undefined : onClick}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      data-ocid={ocid}
      className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-smooth min-w-[3rem] ${colorClass} ${
        active ? "bg-primary/10" : "hover:bg-muted"
      }`}
    >
      <span className="text-lg leading-none">{icon}</span>
      <span className="text-[10px] font-medium leading-none">{label}</span>
    </motion.button>
  );
}
