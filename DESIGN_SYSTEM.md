# Lumine Design System — Creative Direction & Specifications

## 1. Creative Direction Exploration

In adherence to the core requirement of avoiding generic AI aesthetics (neon glow, generic purple/blue gradients, glassmorphism, floating blobs, rounded cards with no hierarchy), we explored three distinct design philosophies:

### Direction A: The Swiss Architectural Archive (Selected & Refined)
- **Concept**: A digital atelier for high-stakes business strategy. Inspired by international typographic style, architectural blueprints, and high-end publication design.
- **Visuals**: Structured grid layouts, subtle 1px border dividers, tactile paper-toned light surfaces, rich obsidian dark surfaces, disciplined monospace metadata paired with clean geometric editorial typography.
- **Strengths**: Signals authority, calm confidence, and deep utility. Focuses on the user's business content rather than ornamental AI distractions.

### Direction B: Nordic Functionalist Workspace
- **Concept**: Organic warmth meets ergonomic minimalism. Earth-slate tones, linen whites, warm wood/clay accents.
- **Evaluation**: Elegant for consumer writing, but less authoritative for financial analysis, corporate pitch decks, and enterprise contracts.

### Direction C: Kinetic High-Finance Intelligence
- **Concept**: Dense, terminal-inspired layout with split command panes and Bloomberg-style tabular information density.
- **Evaluation**: Powerful for data analysts, but intimidating for non-technical entrepreneurs, students, and HR professionals.

### The Decision: *The Modernist Editorial Studio*
Lumine combines the structured rigor of Direction A with accessible human-centered affordances. It feels like an executive boardroom tool crossed with a bespoke typography magazine.

---

## 2. Color System

### Light Mode (The Executive Desk)
- **Canvas Base**: `#F9F9FB` (Soft architectural alabaster)
- **Surface Elevated**: `#FFFFFF` (Crisp linen white)
- **Surface Hover**: `#F1F3F7` (Gentle cool stone)
- **Border Subdued**: `#E5E7EB` (Subtle structural line)
- **Border Emphasized**: `#D1D5DB`
- **Text Primary**: `#111827` (Deep ink obsidian)
- **Text Secondary**: `#4B5563` (Slate graphite)
- **Text Muted**: `#9CA3AF` (Refined silver)
- **Accent Primary**: `#1E40AF` (Deep Architectural Cobalt / Sapphire)
- **Accent Interactive**: `#2563EB`
- **Accent Highlight**: `#D97706` (Warm brass / amber for highlights and caution)
- **Success**: `#059669` (Subdued forest emerald)
- **Danger**: `#DC2626` (Refined crimson)

### Dark Mode (The Obsidian Vault)
- **Canvas Base**: `#0B0D11` (Deep basalt, void of muddy purple tint)
- **Surface Elevated**: `#13161C` (Muted dark slate)
- **Surface Hover**: `#1A1E26` (Subtle elevated graphite)
- **Border Subdued**: `#232732` (Subtle dark stroke)
- **Border Emphasized**: `#323846`
- **Text Primary**: `#F3F4F6` (Cool bone white)
- **Text Secondary**: `#9CA3AF` (Muted silver slate)
- **Text Muted**: `#6B7280`
- **Accent Primary**: `#3B82F6` (Electric cobalt blue with balanced luminance)
- **Accent Interactive**: `#60A5FA`
- **Accent Highlight**: `#F59E0B` (Warm gold)
- **Success**: `#10B981` (Crisp mint)
- **Danger**: `#EF4444` (Coral red)

---

## 3. Typography Hierarchy

- **Primary Sans-Serif**: `Inter`, `Plus Jakarta Sans`, or system `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
- **Editorial Display**: `Instrument Serif` / `Georgia` / `Playfair Display` for high-impact hero headings and formal document title previews.
- **Monospace Precision**: `JetBrains Mono`, `ui-monospace`, `SFMono-Regular`, `Menlo`, monospace for metadata, data cells, timestamps, and model parameters.

### Scales
- `Display Hero`: `text-5xl md:text-6xl font-bold tracking-tight`
- `H1 Page Title`: `text-3xl font-semibold tracking-tight`
- `H2 Section Title`: `text-2xl font-semibold`
- `H3 Card / Modal Title`: `text-lg font-medium`
- `Body Large`: `text-base leading-relaxed`
- `Body Regular`: `text-sm leading-normal`
- `Caption / Meta`: `text-xs font-mono tracking-wide uppercase`

---

## 4. Brand Monogram & Logo Specifications

The Lumine mark is the **Prism Quadrant**:
- An interlocking geometric monogram composed of an upright architectural pillar (representing stability and core business structure) intersected by a dynamic refractive angle (representing illumination and AI clarity).
- Implemented as clean inline SVGs for zero layout shift, crisp rendering at all scale factors, and automatic theme adaptation.

---

## 5. Component Interaction Philosophy

- **Buttons**: Structured rectangular forms with a slight 6px corner radius (`rounded-md`), refined 1px border contrast, subtle active scale transform (`active:scale-[0.98]`), and tactile focus rings.
- **Cards & Surfaces**: Clean 1px borders without diffuse drop shadows. Visual depth is created through surface tonal contrast (`bg-card` vs `bg-canvas`), not excessive blur.
- **Tabs & Selectors**: Understated segmented pills or underlined architectural tabs with precise micro-transitions.
- **Directional & RTL Awareness**: All components respect `dir="rtl"` with logical margin/padding utilities (`ms-`, `me-`, `text-start`, `text-end`).
