import { Button } from "@/components/ui/button";
import { Film, Sparkles, Zap } from "lucide-react";
import { motion } from "motion/react";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";

export function Login() {
  const { login, isLoading } = useAuth();

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-background px-6"
      data-ocid="login_page"
    >
      {/* Glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-primary blur-[120px] opacity-10" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="relative w-full max-w-sm flex flex-col items-center gap-8"
      >
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 rounded-3xl gradient-accent flex items-center justify-center shadow-2xl">
            <img
              src="/assets/generated/cropcut-logo-transparent.dim_200x200.png"
              alt="CropCut"
              className="w-14 h-14 object-contain"
            />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-display font-bold text-foreground">
              Crop<span className="text-primary">Cut</span>
            </h1>
            <p className="text-sm text-muted-foreground">Pro Video Editor</p>
          </div>
        </div>

        {/* Feature bullets */}
        <div className="w-full space-y-3">
          {[
            { icon: Film, text: "Multi-layer timeline editor" },
            { icon: Zap, text: "Fast 4K rendering & export" },
            { icon: Sparkles, text: "AI-powered editing tools" },
          ].map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-3 bg-card rounded-xl p-3 border border-border"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon size={16} className="text-primary" />
              </div>
              <span className="text-sm text-foreground">{text}</span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <Button
          className="w-full gradient-accent text-primary-foreground border-0 h-12 text-base font-semibold"
          onClick={login}
          disabled={isLoading}
          data-ocid="login.submit_button"
        >
          {isLoading ? (
            <LoadingSpinner size={20} />
          ) : (
            "Sign in with Internet Identity"
          )}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          Secure, anonymous login &mdash; no passwords needed.
        </p>
      </motion.div>
    </div>
  );
}
