import { useLocation, useNavigate } from "@tanstack/react-router";
import { Home, LayoutTemplate, PlusSquare, Sparkles, User } from "lucide-react";
import { motion } from "motion/react";

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  ocid: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", icon: Home, path: "/", ocid: "nav.home_tab" },
  {
    label: "Templates",
    icon: LayoutTemplate,
    path: "/templates",
    ocid: "nav.templates_tab",
  },
  { label: "Edit", icon: PlusSquare, path: "/editor", ocid: "nav.edit_tab" },
  {
    label: "AI Tools",
    icon: Sparkles,
    path: "/ai-tools",
    ocid: "nav.ai_tools_tab",
  },
  { label: "Profile", icon: User, path: "/profile", ocid: "nav.profile_tab" },
];

export function BottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isActive = (path: string) =>
    path === "/" ? pathname === "/" : pathname.startsWith(path);

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 h-16 bg-card border-t border-border"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      data-ocid="bottom_nav"
    >
      <div className="flex items-center justify-around h-full max-w-lg mx-auto px-2">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              type="button"
              data-ocid={item.ocid}
              onClick={() => navigate({ to: item.path })}
              className="relative flex flex-col items-center justify-center gap-0.5 w-14 h-full transition-smooth group"
              aria-label={item.label}
            >
              {/* Active indicator bar */}
              {active && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute top-0 left-2 right-2 h-0.5 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              {/* Icon */}
              <motion.div
                animate={{ scale: active ? 1.1 : 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                <Icon
                  size={20}
                  className={
                    active
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-foreground transition-smooth"
                  }
                  strokeWidth={active ? 2.5 : 2}
                />
              </motion.div>
              {/* Label */}
              <span
                className={`text-[10px] font-medium leading-none ${
                  active
                    ? "text-primary"
                    : "text-muted-foreground group-hover:text-foreground"
                } transition-smooth`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
