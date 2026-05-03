import { InternetIdentityProvider } from "@caffeineai/core-infrastructure";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import { Suspense, lazy, useState } from "react";

import { Toaster } from "@/components/ui/sonner";
import { AppLayout } from "./components/AppLayout";
import { LoadingScreen } from "./components/LoadingSpinner";
import { SplashScreen } from "./components/SplashScreen";

const HomePage = lazy(() =>
  import("./pages/Home").then((m) => ({ default: m.Home })),
);
const TemplatesPage = lazy(() =>
  import("./pages/Templates").then((m) => ({ default: m.Templates })),
);
const EditorPage = lazy(() =>
  import("./pages/Editor").then((m) => ({ default: m.Editor })),
);
const AIToolsPage = lazy(() =>
  import("./pages/AITools").then((m) => ({ default: m.AITools })),
);
const ProfilePage = lazy(() =>
  import("./pages/Profile").then((m) => ({ default: m.Profile })),
);
const LoginPage = lazy(() =>
  import("./pages/Login").then((m) => ({ default: m.Login })),
);

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60, retry: 1 } },
});

interface RouterContext {
  isAuthenticated: boolean;
}

const rootRoute = createRootRoute({
  component: () => (
    <AppLayout>
      <Suspense fallback={<LoadingScreen />}>
        <AnimatePresence mode="wait">
          <Outlet />
        </AnimatePresence>
      </Suspense>
    </AppLayout>
  ),
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => <HomePage />,
});

const templatesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/templates",
  component: () => <TemplatesPage />,
});

const editorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/editor",
  component: () => <EditorPage />,
});

const aiToolsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-tools",
  component: () => <AIToolsPage />,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: () => <ProfilePage />,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: () => <LoginPage />,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  templatesRoute,
  editorRoute,
  aiToolsRoute,
  profileRoute,
  loginRoute,
]);

const router = createRouter({
  routeTree,
  context: { isAuthenticated: false } as RouterContext,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  const [splashDone, setSplashDone] = useState(false);

  return (
    <InternetIdentityProvider>
      <QueryClientProvider client={queryClient}>
        <AnimatePresence>
          {!splashDone && (
            <SplashScreen onComplete={() => setSplashDone(true)} />
          )}
        </AnimatePresence>
        {splashDone && <RouterProvider router={router} />}
        <Toaster position="top-center" richColors theme="dark" />
      </QueryClientProvider>
    </InternetIdentityProvider>
  );
}
