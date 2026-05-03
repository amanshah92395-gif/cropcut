import { Button } from "@/components/ui/button";
import { motion } from "motion/react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  ctaLabel?: string;
  onCta?: () => void;
  ocid?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  ctaLabel,
  onCta,
  ocid = "empty_state",
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      className="flex flex-col items-center justify-center gap-4 py-16 px-8 text-center"
      data-ocid={ocid}
    >
      {icon && (
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground">
          {icon}
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <h3 className="text-base font-semibold font-display text-foreground">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {ctaLabel && onCta && (
        <Button
          onClick={onCta}
          className="gradient-accent text-primary-foreground border-0 mt-2"
          data-ocid={`${ocid}.cta_button`}
        >
          {ctaLabel}
        </Button>
      )}
    </motion.div>
  );
}
