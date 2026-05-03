# CropCut — Design Brief

## Tone & Differentiation
Refined, premium dark-mode video editor inspired by professional NLE software. Minimalist black UI (#0F0F0F) with vibrant green accent (#00D084). Bold, tech-forward aesthetic that prioritizes beginner-friendly workflows without sacrificing power-user capability.

## Color Palette (OKLCH)

| Token | L | C | H | Usage | Dark-mode L | Dark-mode C | Dark-mode H |
|-------|---|---|---|-------|------------|------------|------------|
| Primary / Accent | 0.72 | 0.196 | 142 | CTAs, active states, progress | 0.72 | 0.196 | 142 |
| Background | 0.99 | 0 | 0 | Light theme surface | 0.06 | 0 | 0 |
| Card | 0.98 | 0 | 0 | Light theme cards | 0.11 | 0 | 0 |
| Text / Foreground | 0.15 | 0 | 0 | Light theme text | 0.97 | 0 | 0 |
| Destructive | 0.58 | 0.22 | 25 | Delete, cancel actions | 0.68 | 0.19 | 22 |
| Muted | 0.92 | 0 | 0 | Secondary accents | 0.2 | 0 | 0 |

## Typography
| Layer | Font | Size | Weight | Line-height |
|-------|------|------|--------|-------------|
| Display | Space Grotesk | 28–48px | 600–700 | 1.2 |
| Body | Plus Jakarta Sans | 14–16px | 400–500 | 1.5 |
| Mono | Geist Mono | 12–14px | 400–500 | 1.4 |

## Structural Zones
| Zone | Surface | Border | Notes |
|------|---------|--------|-------|
| Header | bg-card | border-b | Fixed top, nav branding |
| Timeline | bg-background | border-border | Editable clip area with tracks |
| Properties | bg-card / bg-muted | border-border | Right panel, collapsible |
| Bottom Nav | bg-card | border-t | 5 tabs: Home \| Templates \| Edit \| AI Tools \| Profile |
| Modal/Overlay | bg-popover | ring | Centered, scrim backdrop |

## Spacing & Rhythm
- Grid: 4px base unit (tight, productive)
- Padding: 12px (sm), 16px (md), 24px (lg), 32px (xl)
- Gap: 8px (components), 16px (sections)
- Mobile breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)

## Component Patterns
- **Buttons**: Primary green (#00D084) with white text. Hover: 10% brightness lift. Secondary: gray outline with scale 1.02 on hover.
- **Bottom Nav**: 5 tabs with green underline (3px) for active state. Smooth transition (300ms).
- **Timeline Clip**: Card with track color overlay. Hover: slight scale (1.02) + shadow-md. Drag: cursor grab, shadow-lg.
- **Cards**: bg-card with subtle border, minimal shadow. Hover: border-accent on interactive cards.
- **Inputs**: bg-input with border-border. Focus: ring with 2px accent border.
- **Progress**: Animated stripe pattern (green accent) on dark background.

## Motion & Animation Choreography
- **Page transitions**: Fade (300ms) + slide-up (200ms) staggered.
- **Splash screen**: CropCut logo (green + black) animates scale 0.8→1.0 (1.5s ease-out) + fade 0→1 (1s).
- **Hover states**: Scale 1.02 + transition-smooth (300ms) on buttons, clip cards.
- **Timeline drag**: Shadow-lg during drag, instant drop feedback.
- **Modal entry**: Fade-in (300ms) + slide-in-bottom (400ms).
- **Progress bar**: Stripe animation (horizontal 2s linear infinite).

## Constraints & Quality
- No raw colors: all `oklch(var(--*))` from tokens.
- No generic gradients: only green accent gradient for hover/active states.
- No bouncy animations: cubic-bezier(0.4, 0, 0.2, 1) for smoothness.
- Accessibility: AA+ contrast (all text on primary/background passes).
- Mobile-first CSS: base styles for mobile, media queries for larger screens.

## Phase 2 UI Components (Tokens Only)
| Component | CSS Class | Keyframe | Color Token | Interaction |
|-----------|-----------|----------|------------|-------------|
| Waveform Bars | `.waveform-bar` | `waveform-bars` | `--accent` | Vertical scale animation, 0.6s ease-in-out |
| Chroma Swatch | `.chroma-swatch` | — | `--border` / `--accent` on hover | Scale 1.05, smooth border transition |
| PiP Handle | `.pip-handle` | — | `--accent` / `--accent/40` on hover | Drag cursor, corner positioning |
| BPM Badge | `.bpm-badge` | `bpm-pulse` | `--accent` (0.75 0.15 70 amber glow) | Pulse ring 1.5s, subtle amber highlight |
| Recording Pulse | `.pulse-red-ring` | `pulse-red` | `--destructive` | Red glow ring 2s, recording state indicator |
| Result Card Action | `.result-card-accept`, `.result-card-discard` | — | Primary green / destructive red | Accept: `--primary` green, Discard: `--destructive` red |

## Signature Detail
Green accent underline (3px) beneath active bottom-nav tabs, mirroring the energy of green CTAs. Creates a cohesive visual language across the app's primary navigation. Smooth color transition matches the premium, refined aesthetic. Phase 2 extends this palette with red pulse animations for recording state and warm amber glows for BPM markers, maintaining dark-mode refinement while adding visual energy to interactive elements.

