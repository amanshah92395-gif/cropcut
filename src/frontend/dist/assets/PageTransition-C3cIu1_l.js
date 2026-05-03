import { j as jsxRuntimeExports, m as motion } from "./index-BCxknQoB.js";
function PageTransition({
  children,
  className = ""
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    motion.div,
    {
      initial: { opacity: 0, y: 8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
      className,
      children
    }
  );
}
export {
  PageTransition as P
};
