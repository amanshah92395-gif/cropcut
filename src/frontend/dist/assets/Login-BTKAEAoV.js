import { j as jsxRuntimeExports, m as motion, S as Sparkles, am as LoadingSpinner } from "./index-BCxknQoB.js";
import { B as Button } from "./button-yGdcMVuM.js";
import { u as useAuth } from "./useAuth-DyQiwwkj.js";
import { F as Film } from "./film-DAITeKEl.js";
import { Z as Zap } from "./zap-BTvQv4a-.js";
function Login() {
  const { login, isLoading } = useAuth();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "min-h-screen flex flex-col items-center justify-center bg-background px-6",
      "data-ocid": "login_page",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 pointer-events-none overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-primary blur-[120px] opacity-10" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] },
            className: "relative w-full max-w-sm flex flex-col items-center gap-8",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-20 h-20 rounded-3xl gradient-accent flex items-center justify-center shadow-2xl", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "img",
                  {
                    src: "/assets/generated/cropcut-logo-transparent.dim_200x200.png",
                    alt: "CropCut",
                    className: "w-14 h-14 object-contain"
                  }
                ) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "text-3xl font-display font-bold text-foreground", children: [
                    "Crop",
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-primary", children: "Cut" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Pro Video Editor" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full space-y-3", children: [
                { icon: Film, text: "Multi-layer timeline editor" },
                { icon: Zap, text: "Fast 4K rendering & export" },
                { icon: Sparkles, text: "AI-powered editing tools" }
              ].map(({ icon: Icon, text }) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: "flex items-center gap-3 bg-card rounded-xl p-3 border border-border",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { size: 16, className: "text-primary" }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm text-foreground", children: text })
                  ]
                },
                text
              )) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  className: "w-full gradient-accent text-primary-foreground border-0 h-12 text-base font-semibold",
                  onClick: login,
                  disabled: isLoading,
                  "data-ocid": "login.submit_button",
                  children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoadingSpinner, { size: 20 }) : "Sign in with Internet Identity"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground text-center", children: "Secure, anonymous login — no passwords needed." })
            ]
          }
        )
      ]
    }
  );
}
export {
  Login
};
