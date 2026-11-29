# Lumine — Intelligent Business Solutions Platform

> **One Platform. One Intelligent Business Workspace. A World of Business Solutions.**

Lumine is a high-craft, production-minded AI business platform engineered to unify business strategy, document generation, presentations, data analytics, diagramming, marketing, finance, and operations into a single cohesive workspace.

---

## Key Pillars

1. **Unified AI Business Workspace**: A central command surface to launch tasks, manage projects, analyze files, and generate multi-format deliverables.
2. **Specialized Business Tool Library**: Deeply structured tools across 10 business domains (Writing, Presentations, Data & Spreadsheets, Diagrams, Marketing, Finance, Research, HR, Sales, Project Management).
3. **Connected Business Workflows**: Cross-tool contextual continuity (e.g. Turn a strategic business plan into an investor pitch deck, dynamic financial model, and marketing rollout plan).
4. **Real Production Deliverables**: Generates genuine downloadable `.docx`, `.pptx` (fully editable vector slides), `.xlsx`, `.pdf`, `.svg`, `.json`, and `.csv` files.
5. **Internationalization & Multi-Locale Architecture**: Native support for the top 10 global languages (English, 中文, Español, हिन्दी, العربية with complete RTL layouts, Français, Português, বাংলা, 日本語, Deutsch).
6. **Tiered Subscription & Entitlement Engine**: Enterprise-ready Free, Plus, Pro, and Premium tiers with real-time token, credit, and feature rate-limiting.
7. **Dual-Theme Design System**: Independently crafted Dark and Light modes grounded in Swiss Modernist editorial design and functional high-craft digital product architecture.

---

## Technology Stack

- **Frontend**: Next.js 14+ / React 18, TypeScript, Tailwind CSS, Lucide Icons, Framer Motion transitions.
- **Backend**: Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.0 (Async), Alembic, Uvicorn.
- **Data & File Engines**: `python-docx`, `python-pptx`, `openpyxl`, `reportlab`, `pandas`.
- **Database**: PostgreSQL / SQLite (zero-config local development, production-ready schema).
- **AI Orchestration**: Provider abstraction layer supporting Google Gemini API with robust offline Demo Mode fallback.

---

## Quick Start

### 1. Backend Setup
```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000` to access the Lumine workspace.
