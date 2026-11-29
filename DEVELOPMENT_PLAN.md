# Lumine — Development Plan & Execution Roadmap

This roadmap delineates the systematic phases from Phase 0 to Phase 9. Each phase builds upon verified foundations.

---

## Phase 0: Product & Creative Direction (In Progress)
- [x] Workspace & environment inspection.
- [x] Git repository initialization.
- [x] Product requirement specification & architectural blueprint.
- [x] Exploration of 3 distinct aesthetic directions & brand identity finalization.
- [x] Design tokens, color system, typography, and SVG asset specifications.
- [x] Core documentation bundle (`README.md`, `DEVELOPMENT_PLAN.md`, `PROJECT_STATUS.md`, etc.).

## Phase 1: Foundations & Architecture
- [ ] Initialize Next.js frontend with Tailwind CSS, Lucide, TypeScript, i18n support, and theme provider.
- [ ] Initialize FastAPI backend with modular app layout, Pydantic schemas, and SQLAlchemy async models.
- [ ] Implement database initialization (SQLite default for effortless local run, configurable PostgreSQL for production).
- [ ] Configure environment variables, configuration loaders, and error middleware.
- [ ] Implement offline high-fidelity Demo Mode engine.

## Phase 2: Brand, Design System & Frontend Shell
- [ ] Original brand assets: SVG logo, monogram, favicons, dark/light variants.
- [ ] Global theme switcher (Light, Dark, System) with CSS variables & smooth transitions.
- [ ] Public landing page: Hero, feature showcases, interactive tool browser, workflow visualizer, pricing matrix, FAQ, and footer.
- [ ] Authentication pages: Login, Registration, Password Reset, Profile Onboarding.
- [ ] Main Workspace layout: Top navigation, collapsible sidebar, command palette (Cmd+K / Ctrl+K), notifications pane.

## Phase 3: Backend Core, Identity & Workspaces
- [ ] JWT authentication with bcrypt password hashing and token expiration.
- [ ] Workspace and multi-tenant project management API.
- [ ] Asset & file catalog: Metadata tracking, upload validation, storage handler.
- [ ] User preferences & localized settings persistence.
- [ ] Audit log and security event tracking.

## Phase 4: AI Engine & Orchestration
- [ ] Provider abstraction interface (`BaseAIProvider`, `GeminiProvider`, `DemoProvider`).
- [ ] Task classifier and intent routing engine (Document, Presentation, Analysis, Diagram, Strategy, etc.).
- [ ] Structured schema generation & response validation using Pydantic.
- [ ] Background job executor and progress tracking.
- [ ] Usage tracking, token accounting, and spend budgeting.

## Phase 5: Core Business Tools & Real File Generators
- [ ] Document Generator: Business proposals, contracts, executive summaries -> Downloadable `.docx` and `.pdf`.
- [ ] Presentation Generator: Slide layouts, speaker notes, structured slides -> Downloadable editable `.pptx`.
- [ ] Spreadsheet & Analytics Engine: CSV/XLSX parser, summary statistics, KPI calculations, downloadable `.xlsx`.
- [ ] Diagram Engine: Mermaid & SVG flowcharts, Gantt charts, organizational hierarchies.
- [ ] Research & Marketing Workspaces: Competitor SWOT, marketing campaigns, content calendar.

## Phase 6: Subscriptions & Entitlements
- [ ] Four-tier plan definitions: Free, Plus, Pro, Premium.
- [ ] Entitlement engine: Project limits, export formats, credit quotas, model access.
- [ ] Mock billing provider with simulated checkout, subscription upgrades, cancellations, and invoices.
- [ ] Subscription dashboard with live usage meters.

## Phase 7: Internationalization & Multi-Locale
- [ ] Translation dictionaries for 10 languages: en, zh, es, hi, ar, fr, pt, bn, ja, de.
- [ ] Directional CSS & layout switching for Arabic (RTL).
- [ ] Multilingual typographic adjustments for non-Latin scripts (Hindi, Bengali, Japanese, Chinese, Arabic).
- [ ] Locale-aware formatting for numbers, dates, and currencies.

## Phase 8: Hardening, Testing & Verification
- [ ] Backend test suite (Pytest: Auth, Projects, AI Router, Export Generators, Entitlements).
- [ ] Frontend build and lint verification.
- [ ] Security audit: Rate limiting, CORS, input sanitization, file upload boundaries.
- [ ] Cross-browser and responsive UI verification.

## Phase 9: Deployment Readiness & Handover
- [ ] Production Dockerfile and docker-compose configurations.
- [ ] Deployment guide (Cloud Run, Vercel, VPS).
- [ ] Final documentation update in `PROJECT_STATUS.md`.
