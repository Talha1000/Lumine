# Lumine Design System — The Intelligent Business Prism

*Version: 2.0 (Redesigned & Reconstructed)*
*Date: 2026-11-29*

---

## 1. Brand Identity & Personality

Lumine is designed as an intellectual business operating system. It communicates **quiet authority, architectural rigor, and executive clarity**.

### Visual Core Principles
1. **Clarity Over Ornamentation**: No random floating blobs, gratuitous gradients, or fake decorative cards. Every element has a functional purpose.
2. **Tactile Craftsmanship**: Surfaces have depth achieved through calibrated 1px structural borders and subtle tone contrast rather than blurry diffuse shadows.
3. **Information Dignity**: Data, financial models, and strategic text are presented with publication-grade typographic hierarchy.
4. **Ergonomic Flow**: Complex business workflows (plans, pitch decks, financials) feel intuitive, editable, and interconnected.

---

## 2. Brand Mark: The Prismatic Monolith

The Lumine mark is an isometric hexagonal prism with three interlocking optical facets:
- **Left Facet (Structure & Context)**: Deep architectural navy/slate representing enterprise stability.
- **Right Facet (Intelligence & Refraction)**: Precision sapphire/cobalt representing analytical clarity.
- **Crown Facet (Synthesis & Value)**: Warm imperial amber representing executive deliverables and business value.

The three facets seamlessly form an abstract dimensional "L", rendered as a mathematically pure SVG asset.

---

## 3. Calibrated Color Palette

### Light Mode (Executive Atelier)
- **Canvas Base**: `#F8F9FA` (Clean architectural alabaster)
- **Surface Elevated**: `#FFFFFF` (Crisp linen white)
- **Surface Hover**: `#F1F3F5` (Subtle stone tint)
- **Border Subdued**: `#E5E7EB` (Subtle 1px boundary stroke)
- **Border Emphasized**: `#D1D5DB`
- **Text Primary**: `#0F172A` (Deep ink obsidian)
- **Text Secondary**: `#475569` (Slate graphite)
- **Text Muted**: `#94A3B8` (Refined silver)
- **Accent Primary**: `#1D4ED8` (Architectural Sapphire)
- **Accent Interactive**: `#2563EB`
- **Accent Highlight**: `#D97706` (Imperial Amber for metrics & alerts)
- **Success**: `#059669` (Subdued forest emerald)

### Dark Mode (Obsidian Vault)
- **Canvas Base**: `#0A0C10` (Deep obsidian basalt)
- **Surface Elevated**: `#12151C` (Muted dark slate panel)
- **Surface Hover**: `#1A1E27` (Subtle elevated graphite)
- **Border Subdued**: `#20242F` (Structural hairline boundary)
- **Border Emphasized**: `#2E3442`
- **Text Primary**: `#F8FAFC` (Bone white with warm luminescence)
- **Text Secondary**: `#94A3B8` (Muted silver slate)
- **Text Muted**: `#64748B`
- **Accent Primary**: `#3B82F6` (Electric cobalt with calibrated luminance)
- **Accent Interactive**: `#60A5FA`
- **Accent Highlight**: `#F59E0B` (Warm gold)
- **Success**: `#10B981` (Crisp mint)

---

## 4. Typography Scale & Font Pairing

- **Primary Sans**: `Inter` / system stack for crisp interface readability across 10 languages.
- **Display Headings**: `Plus Jakarta Sans` with tight negative tracking (`tracking-tight`) and font weights `600` / `700`.
- **Monospace & Numerical Metrics**: `JetBrains Mono` with tabular numbers (`font-variant-numeric: tabular-nums`).

### Type Scale
- `Display Hero`: `text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.15]`
- `Page Title (H1)`: `text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white`
- `Section Heading (H2)`: `text-xl sm:text-2xl font-semibold tracking-tight`
- `Subheading (H3)`: `text-base sm:text-lg font-medium`
- `Body Large`: `text-base leading-relaxed`
- `Body Regular`: `text-sm leading-normal`
- `Caption / Monospace Meta`: `text-xs font-mono tracking-wider uppercase`

---

## 5. Component Interaction Specifications

### Buttons
- **Primary**: Solid sapphire background (`bg-blue-600 hover:bg-blue-700`), 6px radius (`rounded-md`), subtle top border highlight, active press scale (`active:scale-[0.98]`), and tactile focus ring.
- **Secondary**: Elevated surface (`bg-white dark:bg-slate-800`), 1px hairline border, hover tone shift.
- **Outline**: Transparent background, crisp 1px border (`border-slate-300 dark:border-slate-700`).
- **Ghost**: Unframed with hover background highlight.

### The Live Stage Canvas
- **Document Preview**: Visual document paper margins with live in-line editable headings and bullet points.
- **Slide Preview**: 16:9 widescreen stage with responsive scaling, live slide title/bullet editing, and speaker notes.
- **Spreadsheet Ledger**: Multi-sheet tabs with tabular numeric alignment, formatted currencies, and formulaic calculations.
- **Diagram Graph**: Rendered vector SVG graphs with node zoom, pan, and direct `.mmd` download.
