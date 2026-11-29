# Lumine — System Architecture

```mermaid
graph TD
    Client[Next.js 14+ Frontend SPA/SSR] -->|REST / JSON| Gateway[FastAPI Backend Gateway]
    
    subgraph Frontend Architecture
        Client --> State[Zustand / React Context Store]
        Client --> Theme[Theme Provider - Dark/Light/System]
        Client --> I18n[I18n Provider - 10 Locales + RTL]
        Client --> ExportRenderer[Document/Slide/Data Renderers]
    end

    subgraph Backend Services
        Gateway --> AuthMiddleware[JWT Auth & RBAC]
        Gateway --> EntitlementGuard[Subscription & Quota Guard]
        Gateway --> TaskRouter[AI Task Dispatcher & Classifier]
        
        TaskRouter --> GeminiAdapter[Google Gemini 1.5/2.0 API]
        TaskRouter --> DemoAdapter[Deterministic High-Fidelity Demo Engine]
        
        Gateway --> FileGenerators[File Generation Engine]
        FileGenerators --> DocxGen[python-docx]
        FileGenerators --> PptxGen[python-pptx]
        FileGenerators --> XlsxGen[openpyxl / pandas]
        FileGenerators --> PdfGen[ReportLab]
    end

    subgraph Persistence Layer
        Gateway --> ORM[SQLAlchemy 2.0 Async]
        ORM --> DB[(PostgreSQL / SQLite Local)]
        FileGenerators --> BlobStorage[(Local Disk Storage / Cloud Bucket)]
    end
```

## Architectural Highlights

1. **Modular Monolith**: Clean separation between routing, core business domains, generation pipelines, and data access.
2. **Pluggable AI Providers**: Unified `BaseAIProvider` protocol. Enables switching between Google Gemini, OpenAI, Claude, or local mock engines without rewriting workflow logic.
3. **Deterministic File Synthesizers**: Document, slide, and sheet generation does not execute arbitrary model code. Instead, AI generates strongly validated Pydantic JSON structures which are ingested by deterministic generators (`python-docx`, `python-pptx`, `openpyxl`).
4. **Security by Isolation**: Multi-tenant workspace scoping where all project queries mandate `workspace_id` verification.
5. **Decoupled Billing & Entitlements**: Abstracted payment provider interface allowing smooth swap between Stripe, LemonSqueezy, or mock local provider.
