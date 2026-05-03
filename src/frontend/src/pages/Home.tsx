import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { Project } from "@/types";
import { useNavigate } from "@tanstack/react-router";
import {
  Clock,
  Crown,
  Edit2,
  Plus,
  Search,
  Star,
  Trash2,
  TrendingUp,
  Video,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { EmptyState } from "../components/EmptyState";
import { PageTransition } from "../components/PageTransition";
import { useAuth } from "../hooks/useAuth";
import { useProfile } from "../hooks/useProfile";
import {
  useCreateProject,
  useDeleteProject,
  useProjects,
} from "../hooks/useProjects";

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatDuration(ms: number): string {
  if (!ms) return "0:00";
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 3_600_000) return `${Math.max(1, Math.floor(diff / 60_000))}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  if (diff < 604_800_000) return `${Math.floor(diff / 86_400_000)}d ago`;
  return new Date(ts).toLocaleDateString();
}

function totalDuration(projects: Project[]): string {
  const total = projects.reduce((sum, p) => sum + (p.duration ?? 0), 0);
  return formatDuration(total);
}

// ─── Gradient thumbs for projects without a thumbnail ────────────────────────

const GRADIENTS = [
  "from-primary/40 via-primary/20 to-transparent",
  "from-blue-500/40 via-blue-500/20 to-transparent",
  "from-purple-500/40 via-purple-500/20 to-transparent",
  "from-pink-500/40 via-pink-500/20 to-transparent",
  "from-yellow-500/40 via-yellow-500/20 to-transparent",
  "from-cyan-500/40 via-cyan-500/20 to-transparent",
];

const GRADIENT_ICONS = ["🎬", "🎥", "✨", "🌟", "🎞️", "🎦"];

// ─── Skeleton ────────────────────────────────────────────────────────────────

function ProjectCardSkeleton({ index }: { index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.05 }}
      className="bg-card rounded-2xl border border-border overflow-hidden"
    >
      <Skeleton className="w-full aspect-video" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </motion.div>
  );
}

// ─── Project Card ─────────────────────────────────────────────────────────────

interface ProjectCardProps {
  project: Project;
  index: number;
  onEdit: (id: string) => void;
  onDelete: (project: Project) => void;
}

function ProjectCard({ project, index, onEdit, onDelete }: ProjectCardProps) {
  const grad = GRADIENTS[index % GRADIENTS.length];
  const icon = GRADIENT_ICONS[index % GRADIENT_ICONS.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{
        delay: index * 0.05,
        duration: 0.3,
        ease: [0.4, 0, 0.2, 1],
      }}
      layout
      className="bg-card rounded-2xl border border-border overflow-hidden group"
      data-ocid={`home.project.${index + 1}`}
    >
      {/* Thumbnail */}
      <button
        type="button"
        className={`w-full aspect-video bg-gradient-to-br ${grad} relative flex items-center justify-center cursor-pointer`}
        onClick={() => onEdit(project.projectId)}
        aria-label={`Open ${project.title}`}
      >
        {project.thumbnailUrl ? (
          <img
            src={project.thumbnailUrl}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-3xl select-none">{icon}</span>
        )}
        {/* Play overlay */}
        <div className="absolute inset-0 bg-background/50 opacity-0 group-hover:opacity-100 transition-smooth flex items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center shadow-lg">
            <Edit2 size={16} className="text-primary-foreground" />
          </div>
        </div>
        {/* Duration badge */}
        <div className="absolute bottom-1.5 right-2 bg-background/80 backdrop-blur-sm rounded-md px-1.5 py-0.5 flex items-center gap-1">
          <Clock size={9} className="text-muted-foreground" />
          <span className="text-[10px] font-medium text-foreground">
            {formatDuration(project.duration)}
          </span>
        </div>
      </button>

      {/* Info + actions */}
      <div className="p-3 flex items-center gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">
            {project.title}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {formatRelativeTime(project.updatedAt)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onEdit(project.projectId)}
          className="w-8 h-8 rounded-xl bg-primary/10 hover:bg-primary/20 flex items-center justify-center text-primary transition-smooth flex-shrink-0"
          aria-label="Edit project"
          data-ocid={`home.edit_button.${index + 1}`}
        >
          <Edit2 size={13} />
        </button>
        <button
          type="button"
          onClick={() => onDelete(project)}
          className="w-8 h-8 rounded-xl bg-destructive/10 hover:bg-destructive/20 flex items-center justify-center text-destructive transition-smooth flex-shrink-0"
          aria-label="Delete project"
          data-ocid={`home.delete_button.${index + 1}`}
        >
          <Trash2 size={13} />
        </button>
      </div>
    </motion.div>
  );
}

// ─── Stats Bar ────────────────────────────────────────────────────────────────

interface StatsBarProps {
  projectCount: number;
  totalDur: string;
  isPremium: boolean;
}

function StatsBar({ projectCount, totalDur, isPremium }: StatsBarProps) {
  const stats = [
    {
      label: "Projects",
      value: String(projectCount),
      icon: Video,
      color: "text-primary",
    },
    {
      label: "Total Time",
      value: totalDur,
      icon: Clock,
      color: "text-blue-400",
    },
    {
      label: isPremium ? "Premium" : "Free",
      value: isPremium ? "Pro" : "Basic",
      icon: isPremium ? Crown : Star,
      color: isPremium ? "text-yellow-400" : "text-muted-foreground",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.06 }}
      className="grid grid-cols-3 gap-3"
      data-ocid="home.stats_bar"
    >
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.08 + i * 0.06 }}
          className="bg-card rounded-2xl p-3 flex flex-col gap-2 border border-border"
        >
          <stat.icon size={15} className={stat.color} />
          <div>
            <div className="text-lg font-display font-bold text-foreground leading-none">
              {stat.value}
            </div>
            <div className="text-[10px] text-muted-foreground mt-1">
              {stat.label}
            </div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState<Project | null>(null);

  const { principal } = useAuth();
  const { data: projects = [], isLoading } = useProjects();
  const { data: profile } = useProfile(principal ?? undefined);
  const createProject = useCreateProject();
  const deleteProject = useDeleteProject();

  const filtered = useMemo(() => {
    if (!search.trim()) return projects;
    const q = search.toLowerCase();
    return projects.filter((p) => p.title.toLowerCase().includes(q));
  }, [projects, search]);

  async function handleNewProject() {
    const _result = await createProject.mutateAsync({ title: "New Project" });
    // Navigate to editor; search params wired when editorRoute declares them
    navigate({ to: "/editor" });
  }

  function handleEdit(_id: string) {
    navigate({ to: "/editor" });
  }

  async function handleConfirmDelete() {
    if (!toDelete) return;
    await deleteProject.mutateAsync(toDelete.projectId);
    setToDelete(null);
  }

  const isPremium = profile?.isPremium ?? false;
  const dur = totalDuration(projects);

  return (
    <PageTransition className="min-h-screen pb-4">
      {/* ── Header ── */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-4 pt-12 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-display font-bold text-foreground">
              Crop<span className="text-primary">Cut</span>
            </h1>
            <p className="text-xs text-muted-foreground">Pro Video Editor</p>
          </div>
          <Button
            data-ocid="home.create_project_button"
            onClick={handleNewProject}
            disabled={createProject.isPending}
            className="gradient-accent text-primary-foreground border-0 h-9 px-4 text-sm font-semibold"
          >
            {createProject.isPending ? (
              <span className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin mr-1" />
            ) : (
              <Plus size={16} className="mr-1" />
            )}
            New Project
          </Button>
        </div>

        {/* Search */}
        <div className="relative mt-3" data-ocid="home.search_input">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <Input
            placeholder="Search projects…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-9 bg-background/60 border-border text-sm rounded-xl"
          />
        </div>
      </header>

      <div className="px-4 pt-5 space-y-7">
        {/* Stats */}
        <StatsBar
          projectCount={projects.length}
          totalDur={dur}
          isPremium={isPremium}
        />

        {/* Projects Grid */}
        <section data-ocid="home.projects_section">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-foreground">
              {search ? `Results for "${search}"` : "Recent Projects"}
            </h2>
            {!search && projects.length > 0 && (
              <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <TrendingUp size={11} />
                <span>
                  {projects.length} project{projects.length !== 1 ? "s" : ""}
                </span>
              </div>
            )}
          </div>

          {/* Loading skeletons */}
          {isLoading && (
            <div
              className="grid grid-cols-2 md:grid-cols-3 gap-3"
              data-ocid="home.projects.loading_state"
            >
              {Array.from({ length: 4 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                <ProjectCardSkeleton key={i} index={i} />
              ))}
            </div>
          )}

          {/* Empty state — no projects at all */}
          {!isLoading && projects.length === 0 && (
            <EmptyState
              icon={<Video size={28} />}
              title="Start your first project"
              description="Import a video or start from a template. Your creations will appear here."
              ctaLabel="+ New Project"
              onCta={handleNewProject}
              ocid="home.projects.empty_state"
            />
          )}

          {/* Empty state — search returned nothing */}
          {!isLoading && projects.length > 0 && filtered.length === 0 && (
            <EmptyState
              icon={<Search size={24} />}
              title="No projects match your search"
              description="Try searching for something else."
              ocid="home.search.empty_state"
            />
          )}

          {/* Grid */}
          {!isLoading && filtered.length > 0 && (
            <AnimatePresence mode="popLayout">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {filtered.map((project, i) => (
                  <ProjectCard
                    key={project.projectId}
                    project={project}
                    index={i}
                    onEdit={handleEdit}
                    onDelete={setToDelete}
                  />
                ))}
              </div>
            </AnimatePresence>
          )}
        </section>

        {/* Premium Banner */}
        {!isPremium && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="relative rounded-3xl overflow-hidden gradient-accent p-5 flex flex-col gap-3"
            data-ocid="home.premium_banner"
          >
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse at 80% 50%, oklch(1 0 0 / 0.3), transparent 60%)",
              }}
            />
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-2xl bg-background/20 flex items-center justify-center flex-shrink-0">
                <Zap size={18} className="text-primary-foreground" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-primary-foreground/70">
                  Upgrade
                </p>
                <h3 className="text-base font-display font-bold text-primary-foreground leading-tight">
                  Unlock 4K Export &amp; AI Tools
                </h3>
                <p className="text-[12px] text-primary-foreground/80 mt-1 leading-snug">
                  Remove watermark, faster rendering, AI captions &amp; more.
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="bg-background/20 hover:bg-background/30 text-primary-foreground border-primary-foreground/30 w-fit transition-smooth"
              data-ocid="home.upgrade_button"
            >
              Go Premium
            </Button>
          </motion.div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
      >
        <AlertDialogContent
          data-ocid="home.delete_dialog"
          className="bg-card border-border"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Delete Project?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              <strong className="text-foreground">{toDelete?.title}</strong>{" "}
              will be permanently deleted. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="home.delete_dialog.cancel_button"
              className="border-border"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="home.delete_dialog.confirm_button"
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteProject.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageTransition>
  );
}
