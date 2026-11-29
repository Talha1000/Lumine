# Lumine — Implementation & Reconstruction Plan

---

## Stage 1: Product Audit & Foundations (Completed)
- [x] Inspect existing frontend, backend, routes, and files.
- [x] Create comprehensive `DESIGN_AUDIT.md`.
- [x] Explore 4 distinct creative design directions in `DESIGN_EXPLORATION.md`.
- [x] Finalize `IMPLEMENTATION_PLAN.md`.

---

## Stage 2: Reconstruct Brand Identity & Design System
- [ ] Revise `DESIGN_SYSTEM.md` with complete design tokens, component specifications, and typography hierarchy.
- [ ] Redesign the brand monogram and logo (`LumineLogo.tsx`) with a distinctive, mathematically balanced SVG mark (The Prismatic Monolith).
- [ ] Update `tailwind.config.ts` and `globals.css` with the refined color palette, tabular numbers, typography scales, and tactile button utilities.

---

## Stage 3: Core UI Primitives & Interactive Elements
- [ ] Upgrade `Button.tsx`: tactile states, micro-interactions, distinct primary/secondary/ghost/outline variants.
- [ ] Build unified primitives: `Select.tsx`, `Textarea.tsx`, `Tooltip.tsx`, `Tabs.tsx`.
- [ ] Create `WorkspaceSidebar.tsx` and `WorkspaceHeader.tsx` to replace overflowing horizontal tabs with a modern collapsible dual-zone workspace layout.

---

## Stage 4: Homepage Reconstruction & Narrative
- [ ] Completely rebuild `HeroSection.tsx`: Eliminate generic centered cards and replace with an art-directed executive split layout with live interactive deliverable switcher.
- [ ] Rebuild `CapabilitiesGrid.tsx`: Replace repetitive 3-column cards with structured domain panels highlighting actual business deliverables.
- [ ] Rebuild `WorkflowVisualizer.tsx`: Connected business context visualizer with clear workflow progression.
- [ ] Rebuild `PricingSection.tsx`: Clear, transparent 4-tier plan comparison.
- [ ] Update `Navbar.tsx` & `Footer.tsx` with refined brand typography, smooth language switcher, and responsive drawer.

---

## Stage 5: Workspace & Specialized Business Studios Re-engineering
- [ ] Re-engineer `workspace/page.tsx`: Seamless collapsible sidebar + expansive center stage canvas.
- [ ] Re-engineer `DocumentStudio.tsx`: Add in-line content editing, section management, and direct non-blocked DOCX/PDF export.
- [ ] Re-engineer `PresentationStudio.tsx`: Add live in-line slide editing (title, subtitle, bullets, speaker notes), theme toggles, and direct PPTX vector export.
- [ ] Re-engineer `SpreadsheetStudio.tsx`: Multi-sheet ledger with editable cells, KPI cards, and direct XLSX export.
- [ ] Re-engineer `DiagramStudio.tsx`: Add **inline interactive SVG rendering** for Mermaid syntax (SVG flowchart / architecture preview) plus source export.
- [ ] Re-engineer `SpreadsheetAnalyzer.tsx`: Clean data matrix, statistical distribution gauges, and prioritized action directives.

---

## Stage 6: Functional Repairs & Performance Hardening
- [ ] Fix export download links to use reliable invisible anchor triggers instead of blocked `window.open` popups.
- [ ] Ensure project context binding across all generation studios.
- [ ] Verify error states and offline fallback consistency.

---

## Stage 7: Localization & Theme Verification
- [ ] Verify 10 languages: English, Chinese, Spanish, Hindi, Arabic (Full RTL), French, Portuguese, Bengali, Japanese, German.
- [ ] Test bidirectional layout (`dir="rtl"`) for Arabic in both the homepage and workspace.
- [ ] Test independent Light Mode and Dark Mode styling across all studios.

---

## Stage 8: Visual QA & Documentation
- [ ] Execute pytest test suite on backend.
- [ ] Build frontend (`npm run build`) and verify 0 compilation or type errors.
- [ ] Capture rendered screenshots in browser and document in `VISUAL_QA.md`.
