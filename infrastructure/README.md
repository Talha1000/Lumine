# Lumine Infrastructure & Hosting Architecture

- **Control Plane + Web UI**: Vercel (`vercel.json`) running Next.js (`frontend/`) + FastAPI control plane (`backend/main.py`), plus local `docker-compose.yml`.
- **Database Target**: Managed PostgreSQL (`DATABASE_URL` via `asyncpg`) for durable production state; ephemeral `/tmp/lumine.db` SQLite currently active on Vercel until `DATABASE_URL` is configured.
- **GPU Compute / Training / vLLM Hosting**: Separate cloud GPU infrastructure (`research/INFRASTRUCTURE_REQUIREMENTS.md`), gated by explicit compute budget sign-off.
