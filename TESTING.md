# Lumine — Testing Strategy & Verification Guide

## 1. Test Levels
1. **Unit Tests**:
   - Pydantic schema validation.
   - JWT encoding, decoding, and expiration.
   - File synthesizer output format compliance (`python-docx`, `python-pptx`, `openpyxl`).
   - Quota computation & entitlement limits.
2. **Integration Tests**:
   - Auth endpoints (Register, Login, Me).
   - Project and Workspace isolation (Tenant A cannot access Tenant B data).
   - Task router handling both Demo Mode and Gemini live responses.
   - Subscription checkout and cancellation flow.
3. **End-to-End & Acceptance Verification**:
   - Full flow: Registration -> Workspace creation -> Project creation -> AI generation -> File export (.docx / .pptx / .xlsx).
   - Theme toggle (Dark / Light / System).
   - I18n translation switching and Arabic RTL rendering.

## 2. Running Test Suites
```bash
# Backend pytest suite
cd backend
pytest tests/ -v
```
