# Lumine Design System — Human-Centred Business Workspace

*Version: 3.0 (Calm, Confident, Human-Centred)*  
*Design Reference: Muse.ai Simplicity & Restraint*  
*Date: November 29, 2026*  

---

## 1. Design Philosophy: Quiet Intelligence

Lumine is designed as a calm, approachable, human-centred business workspace. Rather than advertising that it is "powered by AI" with loud gradients, glowing borders, or blueprint lines, Lumine demonstrates its intelligence through an effortless, distraction-free product experience.

### Core Tenets
1. **Simplicity Without Cheapness**: Generous negative space, immaculate composition, and intentional visual restraint. Every element on screen earns its presence.
2. **Confidence Without Noise**: The product speaks in a calm, authoritative, human voice. No uppercase monospace slogans, no badge overload, no decorative floating blobs.
3. **Conversational Focus**: The central workspace experience is anchored around a single welcoming question: *"What would you like to get done?"*
4. **Progressive Disclosure**: Only essential controls are presented upfront. Dedicated deliverable studios unfold naturally when relevant.
5. **Real Deliverables Over Chat**: Document, presentation, spreadsheet, and diagram workflows feel like genuine creative software, not conversational chat windows.

---

## 2. Visual Identity: The Lumine Aperture

The Lumine mark is a pure, geometric aperture emblem representing optical clarity, focus, and distillation:
- **Form**: A soft-cornered square containing a crisp central lens ring and four cardinal focus rays, symbolizing raw business inquiries being brought into sharp focus.
- **Wordmark**: `Lumine` in balanced, optical-kerning sans-serif (`font-semibold text-lg tracking-[-0.03em]`), without uppercase shouting or redundant subheadings.

---

## 3. Surface & Color System

The palette relies on organic, neutral materials rather than harsh neon blues or cyan gradients.

### Light Theme (Warm Alabaster Canvas)
- **Canvas Base**: `#FFFFFF` / `#FAFAF9` (Warm soft alabaster)
- **Card / Surface**: `#FFFFFF` with hairline `#E5E7EB` / `#E7E5E4` borders
- **Primary Text**: `#18181B` (Deep Carbon Zinc)
- **Secondary Text**: `#52525B` / `#71717A` (Muted Graphite)
- **Muted Text**: `#A1A1AA` (Soft Stone)
- **Primary Interactive**: `#18181B` (Deep Charcoal Button with White Text)
- **Accent Highlight**: `#2563EB` (Calibrated Blue for active states & links)
- **Success / Positive**: `#10B981` (Natural Emerald)

### Dark Theme (Velvety Midnight)
- **Canvas Base**: `#09090B` (Velvety Zinc-950)
- **Card / Surface**: `#121214` / `#18181B` with subtle `#27272A` borders
- **Primary Text**: `#F4F4F5` (Warm Bone White)
- **Secondary Text**: `#A1A1AA` (Soft Slate)
- **Muted Text**: `#71717A` (Charcoal Muted)
- **Primary Interactive**: `#FFFFFF` (Crisp White Button with Zinc Text)
- **Accent Highlight**: `#60A5FA` (Soft Sky Blue)
- **Success / Positive**: `#34D399` (Mint)

---

## 4. Typography Hierarchy

- **Font Family**: Modern clean sans-serif (`Inter`, system UI stack) with tabular numeric support for financial models.
- **Heading Lineage**:
  - `Hero Heading`: `text-4xl sm:text-5xl md:text-6xl font-medium tracking-[-0.035em] leading-[1.12]`
  - `Workspace Greeting`: `text-3xl sm:text-4xl font-medium tracking-[-0.03em]`
  - `Section Title`: `text-2xl sm:text-3xl font-medium tracking-[-0.03em]`
  - `Studio Title`: `text-xl sm:text-2xl font-medium tracking-tight`
  - `Body Copy`: `text-sm sm:text-base font-normal leading-relaxed text-neutral-600 dark:text-neutral-400`
  - `Captions & Tags`: `text-xs font-medium text-neutral-500`

---

## 5. Information Architecture & Navigation

### Unobtrusive Dual-Mode Navigation
- **Workspace Sidebar**: Smoothly collapses from `w-60` to `w-16` icon rail.
- **Logical Sections**:
  - `Workspace`: Overview (Home), Documents, Presentations, Financial Models, Diagrams & Systems, Data Analysis.
  - `Management`: Projects & Files, Plan & Usage.
- **Top Header**: Simple breadcrumbs (`Lumine / Document Studio`), theme toggle, and account menu.
- **Single Global Language**: Clean English interface with semantic HTML for browser-native translation compatibility.

---

## 6. Deliverable Studio Design Standards

1. **Document Studio**: Styled like an executive drafting desk. Broad reading column, in-line editable headings and paragraphs, and one-click `.docx` and `.pdf` downloads.
2. **Presentation Creator**: 16:9 widescreen slide canvas with slide timeline thumbnails, in-line editable titles and bullet points, dark/light slide theme toggle, and genuine `.pptx` export.
3. **Financial Modeler**: Multi-sheet workbook tabs, formatted financial figures (`font-tabular`), in-line editable cells, KPI summary cards, and `.xlsx` export.
4. **Visual Architect**: Vector SVG diagram stage with zoom in/out/reset controls, interactive visual canvas, and Mermaid AST code view with `.mmd` download.
