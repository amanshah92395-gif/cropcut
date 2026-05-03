import { motion } from "motion/react";

interface LoadingSpinnerProps {
  size?: number;
  className?: string;
}

export function LoadingSpinner({
  size = 24,
  className = "",
}: LoadingSpinnerProps) {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{
        repeat: Number.POSITIVE_INFINITY,
        duration: 0.9,
        ease: "linear",
      }}
      className={className}
      style={{ width: size, height: size }}
      aria-label="Loading"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        role="img"
        aria-label="Loading"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="14 42"
          className="text-primary"
        />
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth="2"
          className="text-muted"
          opacity="0.3"
        />
      </svg>
    </motion.div>
  );
}

export function LoadingScreen() {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-[60vh] gap-4"
      data-ocid="loading_state"
    >
      <LoadingSpinner size={40} />
      <p className="text-sm text-muted-foreground animate-pulse">Loading…</p>
    </div>
  );
}
