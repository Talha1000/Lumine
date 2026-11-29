# Lumine — Security & Privacy Architecture

## 1. Authentication & Session Management
- **Passwords**: Hashed with `bcrypt` (work factor 12).
- **JWT**: Signed using HMAC-SHA256 with strong runtime secret keys. Tokens expire after 24 hours. Refresh token rotation enabled.
- **RBAC**: Multi-tenant workspace validation on every route. No tenant can view or mutate resources belonging to another workspace.

## 2. Input Validation & Content Boundaries
- **Pydantic Validation**: All incoming requests and AI responses are strictly validated through explicit schemas.
- **File Upload Protection**: Enforces MIME type whitelisting, file extension verification, magic number inspection, and max payload limits.
- **No Command Execution**: AI responses never execute arbitrary shell commands or direct SQL strings. Generation is mapped to deterministic Python objects.

## 3. Privacy & Data Isolation
- User data, uploaded documents, and AI tasks are strictly isolated per workspace.
- In production, data is stored with encryption at rest and in transit (TLS 1.3).
