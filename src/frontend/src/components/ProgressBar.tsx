import { motion } from "motion/react";

interface ProgressBarProps {
  value: number; // 0-100
  showLabel?: boolean;
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

const HEIGHT_MAP = { sm: "h-1", md: "h-2", lg: "h-3" } as const;

export function ProgressBar({
  value,
  showLabel = false,
  label,
  className = "",
  size = "md",
  animated = true,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={`w-full flex flex-col gap-1.5 ${className}`}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center">
          {label && (
            <span className="text-xs text-muted-foreground">{label}</span>
          )}
          {showLabel && (
            <span className="text-xs font-medium text-primary ml-auto">
              {clamped}%
            </span>
          )}
        </div>
      )}
      <div
        className={`relative w-full ${HEIGHT_MAP[size]} rounded-full bg-muted overflow-hidden`}
      >
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full gradient-accent"
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        />
        {/* Animated stripe overlay */}
        {animated && clamped > 0 && clamped < 100 && (
          <motion.div
            className="absolute inset-0 opacity-25"
            style={{
              background:
                "repeating-linear-gradient(-45deg, transparent, transparent 6px, oklch(1 0 0 / 0.25) 6px, oklch(1 0 0 / 0.25) 12px)",
            }}
            animate={{ x: ["-100%", "100%"] }}
            transition={{
              repeat: Number.POSITIVE_INFINITY,
              duration: 1.5,
              ease: "linear",
            }}
          />
        )}
      </div>
    </div>
  );
}
