import { j as jsxRuntimeExports, S as Sparkles } from "./index-BCxknQoB.js";
function PremiumBadge({
  size = "md",
  className = "",
  label = "PRO"
}) {
  const sizeClasses = size === "sm" ? "px-1.5 py-0.5 text-[9px] gap-0.5" : "px-2.5 py-1 text-[11px] gap-1";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "span",
    {
      className: `inline-flex items-center font-bold tracking-widest rounded-full gradient-accent text-primary-foreground uppercase ${sizeClasses} ${className}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { size: size === "sm" ? 8 : 10, strokeWidth: 2.5 }),
        label
      ]
    }
  );
}
export {
  PremiumBadge as P
};
