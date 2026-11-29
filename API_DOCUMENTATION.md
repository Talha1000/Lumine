# Lumine — REST API Documentation

Base URL: `/api/v1`

## Endpoints Overview

### Authentication & Account
- `POST /auth/register` — Register new user account.
- `POST /auth/login` — Authenticate and receive JWT bearer token.
- `GET /auth/me` — Retrieve current authenticated profile.
- `PATCH /auth/preferences` — Update language and theme preferences.

### Workspaces & Projects
- `GET /workspaces` — List user's workspaces.
- `POST /workspaces` — Create a new workspace.
- `GET /projects?workspace_id={id}` — List projects in workspace.
- `POST /projects` — Create project.
- `GET /projects/{id}` — Project details with documents & assets.

### AI Solutions & Orchestration
- `POST /ai/classify` — Classify user intent and recommend optimal business tool.
- `POST /ai/generate/document` — Generate business proposals, contracts, plans.
- `POST /ai/generate/presentation` — Generate slide decks with layout structures.
- `POST /ai/generate/spreadsheet` — Generate tabular data, financial models, KPI sheets.
- `POST /ai/generate/diagram` — Generate flowcharts, org charts, decision trees (Mermaid / SVG).
- `POST /ai/analyze/spreadsheet` — Ingest CSV/XLSX and extract analytical insights.

### Export & File Generation
- `POST /export/docx` — Synthesize structured document into downloadable `.docx`.
- `POST /export/pptx` — Synthesize presentation slides into editable `.pptx`.
- `POST /export/xlsx` — Synthesize workbook data into `.xlsx`.
- `POST /export/pdf` — Render document into formatted `.pdf`.

### Subscriptions & Billing
- `GET /billing/plans` — List available subscription tiers and feature entitlements.
- `GET /billing/subscription` — Get current user subscription status and credit balance.
- `POST /billing/checkout` — Initiate upgrade or downgrade.
- `POST /billing/cancel` — Cancel subscription renewal.
