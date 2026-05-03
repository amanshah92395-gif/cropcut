import { r as reactExports, u as useNavigate, j as jsxRuntimeExports, L as LayoutTemplate, m as motion, a as ue } from "./index-BCxknQoB.js";
import { C as ChevronRight, B as Badge } from "./badge-sSPh998S.js";
import { B as Button } from "./button-yGdcMVuM.js";
import { u as useActor, a as useQuery, c as createActor, S as Skeleton } from "./backend-McvzH4dT.js";
import { S as Search, a as Star, E as EmptyState } from "./EmptyState-DTuNiXxm.js";
import { P as PageTransition } from "./PageTransition-C3cIu1_l.js";
function useTemplates() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      var _a;
      if (!actor) return [];
      return ((_a = actor.getTemplates) == null ? void 0 : _a.call(actor)) ?? [];
    },
    enabled: !!actor && !isFetching
  });
}
const CATEGORIES = [
  "All",
  "Intro",
  "Outro",
  "Travel",
  "Tutorial",
  "Promo",
  "Vlog"
];
const CATEGORY_GRADIENTS = {
  Intro: "from-violet-600/80 to-purple-900/90",
  Outro: "from-rose-600/80 to-red-900/90",
  Travel: "from-sky-500/80 to-cyan-900/90",
  Tutorial: "from-amber-500/80 to-orange-900/90",
  Promo: "from-emerald-500/80 to-green-900/90",
  Vlog: "from-pink-500/80 to-fuchsia-900/90",
  Trending: "from-primary/80 to-emerald-900/90",
  Music: "from-blue-500/80 to-indigo-900/90",
  Fashion: "from-pink-500/80 to-rose-900/90",
  Food: "from-orange-500/80 to-red-900/90",
  Business: "from-slate-500/80 to-slate-900/90",
  default: "from-primary/60 to-card"
};
function getCategoryGradient(cat) {
  return CATEGORY_GRADIENTS[cat] ?? CATEGORY_GRADIENTS.default;
}
const CATEGORY_ICONS = {
  Intro: "🎬",
  Outro: "🏁",
  Travel: "✈️",
  Tutorial: "📚",
  Promo: "📣",
  Vlog: "🎥",
  default: "🎞️"
};
function getCategoryIcon(cat) {
  return CATEGORY_ICONS[cat] ?? CATEGORY_ICONS.default;
}
const SAMPLE_TEMPLATES = [
  {
    templateId: "t1",
    name: "Cinematic Intro",
    category: "Intro",
    tags: ["cinematic"],
    createdAt: 0,
    presetJson: "",
    thumbnailUrl: void 0
  },
  {
    templateId: "t2",
    name: "Epic Outro",
    category: "Outro",
    tags: ["epic", "bold"],
    createdAt: 0,
    presetJson: "",
    thumbnailUrl: void 0
  },
  {
    templateId: "t3",
    name: "Travel Montage",
    category: "Travel",
    tags: ["travel", "vlog"],
    createdAt: 0,
    presetJson: "",
    thumbnailUrl: void 0
  },
  {
    templateId: "t4",
    name: "How-To Tutorial",
    category: "Tutorial",
    tags: ["tutorial"],
    createdAt: 0,
    presetJson: "",
    thumbnailUrl: void 0
  },
  {
    templateId: "t5",
    name: "Product Promo",
    category: "Promo",
    tags: ["promo", "ads"],
    createdAt: 0,
    presetJson: "",
    thumbnailUrl: void 0
  },
  {
    templateId: "t6",
    name: "Daily Vlog Opener",
    category: "Vlog",
    tags: ["vlog"],
    createdAt: 0,
    presetJson: "",
    thumbnailUrl: void 0
  },
  {
    templateId: "t7",
    name: "Neon Title Card",
    category: "Intro",
    tags: ["neon", "bold"],
    createdAt: 0,
    presetJson: "",
    thumbnailUrl: void 0
  },
  {
    templateId: "t8",
    name: "Sunset Travel Reel",
    category: "Travel",
    tags: ["travel"],
    createdAt: 0,
    presetJson: "",
    thumbnailUrl: void 0
  },
  {
    templateId: "t9",
    name: "Step-by-Step Guide",
    category: "Tutorial",
    tags: ["tutorial", "clear"],
    createdAt: 0,
    presetJson: "",
    thumbnailUrl: void 0
  }
];
const FEATURED_TEMPLATES = [
  {
    templateId: "f1",
    name: "Viral Short Reel",
    category: "Promo",
    tags: ["trending", "viral"],
    createdAt: 0,
    presetJson: "",
    thumbnailUrl: void 0
  },
  {
    templateId: "f2",
    name: "Cinematic Road Trip",
    category: "Travel",
    tags: ["cinematic"],
    createdAt: 0,
    presetJson: "",
    thumbnailUrl: void 0
  },
  {
    templateId: "f3",
    name: "Beat Drop Opener",
    category: "Intro",
    tags: ["music", "energy"],
    createdAt: 0,
    presetJson: "",
    thumbnailUrl: void 0
  }
];
function TemplateSkeleton() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "w-full aspect-video rounded-2xl" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-3/4 rounded-md" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-3 w-1/3 rounded-md" })
  ] });
}
function TemplateCard({
  template,
  index,
  onUse
}) {
  const gradient = getCategoryGradient(template.category);
  const icon = getCategoryIcon(template.category);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    motion.div,
    {
      initial: { opacity: 0, y: 16, scale: 0.95 },
      animate: { opacity: 1, y: 0, scale: 1 },
      transition: {
        delay: index * 0.07,
        duration: 0.35,
        ease: [0.4, 0, 0.2, 1]
      },
      whileTap: { scale: 0.97 },
      "data-ocid": `templates.item.${index + 1}`,
      className: "bg-card rounded-2xl overflow-hidden border border-border flex flex-col",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: `w-full aspect-video bg-gradient-to-br ${gradient} flex flex-col items-center justify-center gap-1 relative`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-3xl drop-shadow-sm select-none", children: icon }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-semibold uppercase tracking-widest text-white/50", children: template.category }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "absolute inset-0 opacity-10",
                  style: {
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`
                  }
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 flex flex-col gap-2 flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-foreground truncate font-display", children: template.name }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Badge,
              {
                variant: "secondary",
                className: "text-[10px] shrink-0 py-0 h-5 font-medium",
                children: template.category
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              type: "button",
              size: "sm",
              "data-ocid": `templates.use_button.${index + 1}`,
              className: "w-full h-8 text-xs font-semibold gradient-accent text-primary-foreground border-0 transition-smooth",
              onClick: () => onUse(template.templateId),
              children: "Use Template"
            }
          )
        ] })
      ]
    }
  );
}
function FeaturedCard({
  template,
  index,
  onUse
}) {
  const gradient = getCategoryGradient(template.category);
  const icon = getCategoryIcon(template.category);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    motion.div,
    {
      initial: { opacity: 0, x: 24 },
      animate: { opacity: 1, x: 0 },
      transition: {
        delay: 0.1 + index * 0.08,
        duration: 0.35,
        ease: [0.4, 0, 0.2, 1]
      },
      whileTap: { scale: 0.97 },
      "data-ocid": `templates.featured.${index + 1}`,
      className: `flex-shrink-0 w-48 h-32 rounded-2xl bg-gradient-to-br ${gradient} relative overflow-hidden border border-white/10 cursor-pointer flex flex-col justify-between p-3`,
      onClick: () => onUse(template.templateId),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "absolute inset-0 opacity-10",
            style: {
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`
            }
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl drop-shadow select-none", children: icon }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Badge,
            {
              variant: "secondary",
              className: "text-[9px] py-0 h-4 bg-black/30 text-white border-0 font-medium",
              children: "Popular"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-display font-bold text-white leading-tight truncate", children: template.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-white/60 mt-0.5", children: template.category })
        ] })
      ]
    }
  );
}
function Templates() {
  const { data: templates, isLoading } = useTemplates();
  const [activeCategory, setActiveCategory] = reactExports.useState("All");
  const [search, setSearch] = reactExports.useState("");
  const navigate = useNavigate();
  const scrollRef = reactExports.useRef(null);
  const allItems = (templates == null ? void 0 : templates.length) ? templates : SAMPLE_TEMPLATES;
  const filtered = allItems.filter((t) => {
    const matchCat = activeCategory === "All" || t.category === activeCategory;
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });
  function handleUseTemplate(templateId) {
    ue.success("Template loaded!", {
      description: "Your template is ready in the editor.",
      duration: 3500
    });
    sessionStorage.setItem("cropcut_template", templateId);
    navigate({ to: "/editor" });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(PageTransition, { className: "min-h-screen pb-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "sticky top-0 z-30 bg-card border-b border-border px-4 pt-12 pb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-xl font-display font-bold text-foreground mb-3", children: "Templates" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative mb-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Search,
          {
            size: 16,
            className: "absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "search",
            placeholder: "Search templates…",
            value: search,
            onChange: (e) => setSearch(e.target.value),
            className: "w-full h-10 rounded-xl bg-muted border-0 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:ring-1 focus:ring-primary outline-none transition-smooth",
            "data-ocid": "templates.search_input"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4", children: CATEGORIES.map((cat) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          "data-ocid": `templates.category.${cat.toLowerCase()}`,
          onClick: () => setActiveCategory(cat),
          className: `flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-smooth ${activeCategory === cat ? "gradient-accent text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:text-foreground"}`,
          children: cat
        },
        cat
      )) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-5 space-y-6", children: [
      !search && activeCategory === "All" && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "px-4", "data-ocid": "templates.featured_section", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { size: 14, className: "text-yellow-400 fill-yellow-400" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm font-semibold text-foreground", children: "Popular" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              className: "flex items-center gap-0.5 text-xs text-primary font-medium",
              "data-ocid": "templates.see_all_button",
              children: [
                "See all ",
                /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { size: 12 })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            ref: scrollRef,
            className: "flex gap-3 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4",
            children: FEATURED_TEMPLATES.map((tpl, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              FeaturedCard,
              {
                template: tpl,
                index: i,
                onUse: handleUseTemplate
              },
              tpl.templateId
            ))
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "px-4", "data-ocid": "templates.grid_section", children: [
        !search && activeCategory === "All" && /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm font-semibold text-foreground mb-3", children: "All Templates" }),
        isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 md:grid-cols-3 gap-3", children: Array.from({ length: 6 }).map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
          /* @__PURE__ */ jsxRuntimeExports.jsx(TemplateSkeleton, {}, i)
        )) }) : filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          EmptyState,
          {
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(LayoutTemplate, { size: 28 }),
            title: "No templates found",
            description: search ? `No results for "${search}". Try a different search.` : "No templates in this category yet.",
            ocid: "templates.empty_state"
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 md:grid-cols-3 gap-3", children: filtered.map((tpl, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          TemplateCard,
          {
            template: tpl,
            index: i,
            onUse: handleUseTemplate
          },
          tpl.templateId
        )) })
      ] }),
      !isLoading && filtered.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-center text-xs text-muted-foreground pb-2", children: [
        filtered.length,
        " template",
        filtered.length !== 1 ? "s" : ""
      ] })
    ] })
  ] });
}
export {
  Templates
};
