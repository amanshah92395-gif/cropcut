import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

interface AppLayoutProps {
  children: ReactNode;
  hideNav?: boolean;
}

export function AppLayout({ children, hideNav = false }: AppLayoutProps) {
  return (
    <div className="relative min-h-screen bg-background flex flex-col">
      {/* Scrollable content area with bottom padding for nav */}
      <main
        className="flex-1 overflow-y-auto"
        style={{ paddingBottom: hideNav ? 0 : "4rem" }}
      >
        {children}
      </main>
      {!hideNav && <BottomNav />}
    </div>
  );
}
