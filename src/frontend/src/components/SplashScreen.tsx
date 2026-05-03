import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [phase, setPhase] = useState<"enter" | "hold" | "exit">("enter");

  useEffect(() => {
    const hold = setTimeout(() => setPhase("hold"), 600);
    const exit = setTimeout(() => setPhase("exit"), 2000);
    const done = setTimeout(() => onComplete(), 2600);
    return () => {
      clearTimeout(hold);
      clearTimeout(exit);
      clearTimeout(done);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== "exit" && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background"
        >
          {/* Glow ring */}
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.15 }}
            transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
            className="absolute w-64 h-64 rounded-full bg-primary blur-3xl"
          />

          {/* Logo container */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            className="relative flex flex-col items-center gap-6"
          >
            {/* App icon */}
            <motion.div
              animate={
                phase === "hold"
                  ? {
                      boxShadow: [
                        "0 0 0px 0px oklch(0.72 0.196 142/0)",
                        "0 0 40px 8px oklch(0.72 0.196 142/0.4)",
                        "0 0 0px 0px oklch(0.72 0.196 142/0)",
                      ],
                    }
                  : {}
              }
              transition={{
                repeat: Number.POSITIVE_INFINITY,
                duration: 1.5,
                ease: "easeInOut",
              }}
              className="w-28 h-28 rounded-3xl gradient-accent flex items-center justify-center shadow-2xl"
            >
              <img
                src="/assets/generated/cropcut-logo-transparent.dim_200x200.png"
                alt="CropCut Logo"
                className="w-20 h-20 object-contain"
              />
            </motion.div>

            {/* Wordmark */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="flex flex-col items-center gap-1"
            >
              <span className="text-4xl font-display font-bold tracking-tight text-foreground">
                Crop<span className="text-primary">Cut</span>
              </span>
              <span className="text-xs text-muted-foreground tracking-widest uppercase font-body">
                Pro Video Editor
              </span>
            </motion.div>
          </motion.div>

          {/* Loading dots */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="absolute bottom-16 flex gap-1.5"
          >
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8] }}
                transition={{
                  repeat: Number.POSITIVE_INFINITY,
                  duration: 1.2,
                  delay: i * 0.2,
                }}
                className="w-1.5 h-1.5 rounded-full bg-primary"
              />
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
