import { c as createLucideIcon, j as jsxRuntimeExports, m as motion } from "./index-BCxknQoB.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$3 = [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]];
const ChevronDown = createLucideIcon("chevron-down", __iconNode$3);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["path", { d: "M12 15V3", key: "m9g1x1" }],
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
];
const Download = createLucideIcon("download", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["rect", { x: "14", y: "4", width: "4", height: "16", rx: "1", key: "zuxfzm" }],
  ["rect", { x: "6", y: "4", width: "4", height: "16", rx: "1", key: "1okwgv" }]
];
const Pause = createLucideIcon("pause", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }]];
const Play = createLucideIcon("play", __iconNode);
const HEIGHT_MAP = { sm: "h-1", md: "h-2", lg: "h-3" };
function ProgressBar({
  value,
  showLabel = false,
  label,
  className = "",
  size = "md",
  animated = true
}) {
  const clamped = Math.min(100, Math.max(0, value));
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `w-full flex flex-col gap-1.5 ${className}`, children: [
    (showLabel || label) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center", children: [
      label && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: label }),
      showLabel && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-medium text-primary ml-auto", children: [
        clamped,
        "%"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: `relative w-full ${HEIGHT_MAP[size]} rounded-full bg-muted overflow-hidden`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            motion.div,
            {
              className: "absolute left-0 top-0 h-full rounded-full gradient-accent",
              initial: { width: 0 },
              animate: { width: `${clamped}%` },
              transition: { duration: 0.6, ease: [0.4, 0, 0.2, 1] }
            }
          ),
          animated && clamped > 0 && clamped < 100 && /* @__PURE__ */ jsxRuntimeExports.jsx(
            motion.div,
            {
              className: "absolute inset-0 opacity-25",
              style: {
                background: "repeating-linear-gradient(-45deg, transparent, transparent 6px, oklch(1 0 0 / 0.25) 6px, oklch(1 0 0 / 0.25) 12px)"
              },
              animate: { x: ["-100%", "100%"] },
              transition: {
                repeat: Number.POSITIVE_INFINITY,
                duration: 1.5,
                ease: "linear"
              }
            }
          )
        ]
      }
    )
  ] });
}
export {
  ChevronDown as C,
  Download as D,
  ProgressBar as P,
  Pause as a,
  Play as b
};
