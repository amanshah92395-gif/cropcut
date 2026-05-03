import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Bell,
  Check,
  ChevronRight,
  Crown,
  Download,
  Edit3,
  Film,
  LogIn,
  LogOut,
  Moon,
  Pencil,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Trash2,
  User,
  Video,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PageTransition } from "../components/PageTransition";
import { PremiumBadge } from "../components/PremiumBadge";
import { useAuth } from "../hooks/useAuth";
import { useProfile, useUpdateProfile } from "../hooks/useProfile";
import { useDeleteProject, useProjects } from "../hooks/useProjects";
import type { Project } from "../types";

// ─── Upgrade Dialog ───────────────────────────────────────────────────────────

interface PlanCardProps {
  name: string;
  price: string;
  period?: string;
  features: string[];
  highlight?: boolean;
  badge?: string;
  onSelect: () => void;
}

function PlanCard({
  name,
  price,
  period,
  features,
  highlight,
  badge,
  onSelect,
}: PlanCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={`relative rounded-2xl border p-4 cursor-pointer transition-smooth ${
        highlight
          ? "border-primary bg-primary/10 shadow-lg shadow-primary/20"
          : "border-border bg-card"
      }`}
      data-ocid={`upgrade.plan_${name.toLowerCase()}`}
    >
      {badge && (
        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-widest uppercase gradient-accent text-primary-foreground px-2.5 py-0.5 rounded-full">
          {badge}
        </span>
      )}
      <div className="mb-3">
        <p
          className={`text-sm font-bold ${highlight ? "text-primary" : "text-foreground"}`}
        >
          {name}
        </p>
        <div className="flex items-baseline gap-1 mt-1">
          <span className="text-2xl font-display font-black text-foreground">
            {price}
          </span>
          {period && (
            <span className="text-xs text-muted-foreground">{period}</span>
          )}
        </div>
      </div>
      <ul className="space-y-1.5">
        {features.map((f) => (
          <li
            key={f}
            className="flex items-start gap-1.5 text-xs text-muted-foreground"
          >
            <Check
              size={11}
              className={`mt-0.5 shrink-0 ${highlight ? "text-primary" : "text-muted-foreground"}`}
            />
            {f}
          </li>
        ))}
      </ul>
      <Button
        type="button"
        className={`w-full mt-4 h-9 text-xs font-semibold ${
          highlight ? "gradient-accent text-primary-foreground border-0" : ""
        }`}
        variant={highlight ? "default" : "outline"}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {price === "Free" ? "Current Plan" : "Choose Plan"}
      </Button>
    </motion.div>
  );
}

// ─── Upgrade Dialog ───────────────────────────────────────────────────────────

function UpgradeDialog({ onClose }: { onClose: () => void }) {
  const plans = [
    {
      name: "Free",
      price: "Free",
      features: ["720p export", "5 projects", "Basic filters", "Watermark"],
      highlight: false,
    },
    {
      name: "Pro",
      price: "$9.99",
      period: "/mo",
      features: [
        "1080p export",
        "50 projects",
        "All filters",
        "No watermark",
        "AI captions",
      ],
      highlight: true,
      badge: "MOST POPULAR",
    },
    {
      name: "Studio",
      price: "$19.99",
      period: "/mo",
      features: [
        "4K export",
        "Unlimited projects",
        "All AI tools",
        "No watermark",
        "Priority render",
      ],
      highlight: false,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm px-4 pb-4"
      onClick={onClose}
      data-ocid="upgrade.dialog"
    >
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: "spring", stiffness: 340, damping: 28 }}
        className="w-full max-w-sm bg-background rounded-3xl border border-border p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-display font-bold text-foreground">
              Upgrade CropCut
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Unlock professional tools
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-smooth"
            data-ocid="upgrade.close_button"
          >
            <X size={16} />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {plans.map((p) => (
            <PlanCard key={p.name} {...p} onSelect={onClose} />
          ))}
        </div>
        <p className="text-center text-[10px] text-muted-foreground mt-3">
          Cancel anytime · Secure payment via Stripe
        </p>
      </motion.div>
    </motion.div>
  );
}

// ─── Logout Confirm Dialog ────────────────────────────────────────────────────

function LogoutDialog({
  onConfirm,
  onCancel,
}: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-6"
      onClick={onCancel}
      data-ocid="logout.dialog"
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        className="w-full max-w-xs bg-card rounded-2xl border border-border p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center mb-4">
          <LogOut size={22} className="text-destructive" />
        </div>
        <h3 className="text-base font-display font-bold text-foreground mb-1">
          Sign out?
        </h3>
        <p className="text-xs text-muted-foreground mb-5">
          You'll need to sign in again to access your projects.
        </p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1 h-10"
            onClick={onCancel}
            data-ocid="logout.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="flex-1 h-10 bg-destructive text-destructive-foreground hover:bg-destructive/90 border-0"
            onClick={onConfirm}
            data-ocid="logout.confirm_button"
          >
            Sign Out
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Privacy Policy Section ───────────────────────────────────────────────────

function PrivacySection() {
  return (
    <div
      className="bg-card rounded-2xl border border-border p-4 space-y-2"
      data-ocid="privacy.section"
    >
      <div className="flex items-center gap-2 mb-1">
        <Shield size={15} className="text-primary" />
        <h3 className="text-sm font-display font-semibold text-foreground">
          Privacy Policy
        </h3>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">
        CropCut collects minimal data to provide its services. We store your
        video projects, display name, and usage preferences on the Internet
        Computer blockchain — a decentralized, tamper-proof infrastructure. We
        do not sell your personal data to third parties. Your exported videos
        are stored securely and only accessible to you. By using CropCut, you
        agree to our data practices outlined here.
      </p>
      <p className="text-xs text-muted-foreground leading-relaxed">
        For questions, contact us at{" "}
        <span className="text-primary">support@caffeine.ai</span>. This policy
        is effective as of May 2026.
      </p>
    </div>
  );
}

// ─── Project Row ──────────────────────────────────────────────────────────────

interface ProjectRowProps {
  project: Project;
  index: number;
  onDelete: (id: string) => void;
}

function ProjectRow({ project, index, onDelete }: ProjectRowProps) {
  const mins = Math.floor(project.duration / 60);
  const secs = Math.round(project.duration % 60);
  const duration = `${mins}:${secs.toString().padStart(2, "0")}`;

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-smooth"
      data-ocid={`projects.item.${index}`}
    >
      <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
        {project.thumbnailUrl ? (
          <img
            src={project.thumbnailUrl}
            alt={project.title}
            className="w-full h-full rounded-xl object-cover"
          />
        ) : (
          <Film size={16} className="text-muted-foreground" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {project.title}
        </p>
        <p className="text-xs text-muted-foreground">{duration}</p>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-primary transition-smooth"
          aria-label="Edit project"
          data-ocid={`projects.edit_button.${index}`}
        >
          <Edit3 size={13} />
        </button>
        <button
          type="button"
          className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-destructive transition-smooth"
          aria-label="Delete project"
          onClick={() => onDelete(project.projectId)}
          data-ocid={`projects.delete_button.${index}`}
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

// ─── Main Profile Page ────────────────────────────────────────────────────────

export function Profile() {
  const { isAuthenticated, login, logout, principal, isLoading } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile(
    principal ?? undefined,
  );
  const { data: projects = [] } = useProjects();
  const updateProfile = useUpdateProfile();
  const deleteProject = useDeleteProject();

  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState("");
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [isDark] = useState(true); // App is always dark-themed
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile?.displayName) setNameValue(profile.displayName);
  }, [profile?.displayName]);

  useEffect(() => {
    if (editingName) nameInputRef.current?.focus();
  }, [editingName]);

  function startEdit() {
    setEditingName(true);
  }

  function cancelEdit() {
    setNameValue(profile?.displayName ?? "Creator");
    setEditingName(false);
  }

  async function saveName() {
    if (!nameValue.trim() || !profile) return;
    setEditingName(false);
    updateProfile.mutate({
      displayName: nameValue.trim(),
      avatarUrl: profile.avatarUrl,
      isPremium: profile.isPremium,
    });
  }

  const displayName =
    profile?.displayName ?? (isAuthenticated ? "Creator" : "Guest");
  const avatarInitial = displayName.charAt(0).toUpperCase();
  const recentProjects = projects.slice(0, 5);
  const exportCount = 0; // no hook for exports count

  return (
    <PageTransition className="min-h-screen pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-4 pt-12 pb-4">
        <h1 className="text-xl font-display font-bold text-foreground">
          Profile
        </h1>
      </header>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
        className="px-4 pt-5 space-y-4"
      >
        {/* Not authenticated — Login prompt */}
        {!isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-3xl border border-border p-6 flex flex-col items-center text-center gap-3"
            data-ocid="profile.login_prompt"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <User size={28} className="text-primary" />
            </div>
            <div>
              <p className="text-base font-display font-bold text-foreground">
                Sign in to CropCut
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Access your projects, exports, and premium features
              </p>
            </div>
            <Button
              type="button"
              className="w-full gradient-accent text-primary-foreground border-0 h-11 font-semibold mt-1"
              onClick={login}
              disabled={isLoading}
              data-ocid="profile.login_button"
            >
              <LogIn size={16} className="mr-2" />
              {isLoading ? "Signing in…" : "Sign in with Internet Identity"}
            </Button>
          </motion.div>
        )}

        {/* Authenticated: Avatar + Name */}
        {isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="bg-card rounded-3xl border border-border p-5"
            data-ocid="profile.user_card"
          >
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-2xl gradient-accent flex items-center justify-center shadow-lg shadow-primary/30">
                  <span className="text-2xl font-display font-black text-primary-foreground">
                    {avatarInitial}
                  </span>
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-primary border-2 border-card" />
              </div>

              {/* Name + Badge */}
              <div className="flex-1 min-w-0">
                {editingName ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={nameInputRef}
                      value={nameValue}
                      onChange={(e) => setNameValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveName();
                        if (e.key === "Escape") cancelEdit();
                      }}
                      onBlur={saveName}
                      className="flex-1 min-w-0 bg-transparent border-b border-primary text-base font-display font-bold text-foreground outline-none pb-0.5"
                      data-ocid="profile.name_input"
                    />
                    <button
                      type="button"
                      onClick={saveName}
                      className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary"
                      aria-label="Save name"
                      data-ocid="profile.name_save_button"
                    >
                      <Check size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-muted-foreground"
                      aria-label="Cancel edit"
                      data-ocid="profile.name_cancel_button"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-base font-display font-bold text-foreground truncate">
                      {profileLoading ? "Loading…" : displayName}
                    </span>
                    {profile?.isPremium && <PremiumBadge size="sm" />}
                    <button
                      type="button"
                      onClick={startEdit}
                      className="w-5 h-5 rounded-md bg-muted flex items-center justify-center text-muted-foreground hover:text-primary transition-smooth shrink-0"
                      aria-label="Edit display name"
                      data-ocid="profile.name_edit_button"
                    >
                      <Pencil size={10} />
                    </button>
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {principal ? `${principal.slice(0, 16)}…` : ""}
                </p>
              </div>
            </div>

            {/* Stats Row */}
            <div className="mt-4 grid grid-cols-3 divide-x divide-border rounded-xl bg-muted/40 overflow-hidden">
              <div
                className="flex flex-col items-center py-2.5 gap-0.5"
                data-ocid="profile.stat_projects"
              >
                <span className="text-lg font-display font-black text-foreground">
                  {profileLoading ? (
                    <Skeleton className="w-6 h-5" />
                  ) : (
                    (profile?.projectCount ?? projects.length)
                  )}
                </span>
                <span className="text-[10px] text-muted-foreground font-medium">
                  Projects
                </span>
              </div>
              <div
                className="flex flex-col items-center py-2.5 gap-0.5"
                data-ocid="profile.stat_exports"
              >
                <span className="text-lg font-display font-black text-foreground">
                  {exportCount}
                </span>
                <span className="text-[10px] text-muted-foreground font-medium">
                  Exports
                </span>
              </div>
              <div
                className="flex flex-col items-center py-2.5 gap-0.5"
                data-ocid="profile.stat_plan"
              >
                <Badge
                  variant={profile?.isPremium ? "default" : "outline"}
                  className={`text-[9px] px-1.5 py-0 h-4 font-bold tracking-wide ${
                    profile?.isPremium
                      ? "gradient-accent text-primary-foreground border-0"
                      : ""
                  }`}
                >
                  {profile?.isPremium ? "PRO" : "FREE"}
                </Badge>
                <span className="text-[10px] text-muted-foreground font-medium">
                  Status
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Upgrade banner (only if not premium and authenticated) */}
        {isAuthenticated && !profile?.isPremium && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowUpgrade(true)}
            className="w-full gradient-accent rounded-2xl p-4 flex items-center gap-3 text-left shadow-lg shadow-primary/25"
            data-ocid="profile.upgrade_button"
          >
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Crown size={18} className="text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-display font-bold text-primary-foreground">
                Upgrade to Premium
              </p>
              <p className="text-xs text-primary-foreground/75">
                4K export · AI tools · No watermark
              </p>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-primary-foreground">
                $9.99
              </span>
              <ChevronRight size={16} className="text-primary-foreground/80" />
            </div>
          </motion.button>
        )}

        {/* Recent Projects */}
        {isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-2xl border border-border overflow-hidden"
            data-ocid="profile.projects_section"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Video size={14} className="text-primary" />
                <span className="text-sm font-display font-semibold text-foreground">
                  Recent Projects
                </span>
              </div>
              {recentProjects.length > 0 && (
                <Badge variant="outline" className="text-[10px] px-1.5 h-4">
                  {recentProjects.length}
                </Badge>
              )}
            </div>
            {recentProjects.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-7 gap-2"
                data-ocid="profile.projects_empty_state"
              >
                <Film size={28} className="text-muted-foreground/40" />
                <p className="text-xs text-muted-foreground">
                  No projects yet — start creating!
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recentProjects.map((p, i) => (
                  <ProjectRow
                    key={p.projectId}
                    project={p}
                    index={i + 1}
                    onDelete={(id) => deleteProject.mutate(id)}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Settings section */}
        {isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-card rounded-2xl border border-border overflow-hidden"
            data-ocid="profile.settings_section"
          >
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
              <Settings size={14} className="text-primary" />
              <span className="text-sm font-display font-semibold text-foreground">
                Settings
              </span>
            </div>

            {/* Notifications toggle */}
            <div
              className="flex items-center gap-3 px-4 py-3.5"
              data-ocid="settings.notifications_row"
            >
              <Bell size={16} className="text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground font-medium">
                  Push Notifications
                </p>
                <p className="text-xs text-muted-foreground">
                  Export updates & tips
                </p>
              </div>
              <Switch
                checked={notifications}
                onCheckedChange={setNotifications}
                data-ocid="settings.notifications_switch"
              />
            </div>

            <Separator className="mx-4" />

            {/* Theme toggle (always dark, show status) */}
            <div
              className="flex items-center gap-3 px-4 py-3.5"
              data-ocid="settings.theme_row"
            >
              {isDark ? (
                <Moon size={16} className="text-muted-foreground shrink-0" />
              ) : (
                <Sun size={16} className="text-muted-foreground shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground font-medium">Theme</p>
                <p className="text-xs text-muted-foreground">
                  Dark mode active
                </p>
              </div>
              <Badge variant="outline" className="text-[10px] h-5 px-2">
                {isDark ? "Dark" : "Light"}
              </Badge>
            </div>

            <Separator className="mx-4" />

            {/* Privacy Policy link */}
            <div
              className="flex items-center gap-3 px-4 py-3.5"
              data-ocid="settings.privacy_row"
            >
              <Shield size={16} className="text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground font-medium">
                  Privacy Policy
                </p>
                <p className="text-xs text-muted-foreground">
                  How we handle your data
                </p>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </div>
          </motion.div>
        )}

        {/* Privacy Policy text section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28 }}
        >
          <PrivacySection />
        </motion.div>

        {/* Logout Button */}
        {isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Button
              type="button"
              variant="outline"
              className="w-full h-11 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive font-semibold"
              onClick={() => setShowLogout(true)}
              data-ocid="profile.logout_button"
            >
              <LogOut size={16} className="mr-2" />
              Sign Out
            </Button>
          </motion.div>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground pt-1 pb-2">
          CropCut v1.0.0 &middot; © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            Built with caffeine.ai
          </a>
        </p>
      </motion.div>

      {/* Overlays */}
      <AnimatePresence>
        {showUpgrade && <UpgradeDialog onClose={() => setShowUpgrade(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showLogout && (
          <LogoutDialog
            onConfirm={() => {
              logout();
              setShowLogout(false);
            }}
            onCancel={() => setShowLogout(false)}
          />
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
