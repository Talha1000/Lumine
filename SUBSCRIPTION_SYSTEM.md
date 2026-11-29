# Lumine — Subscription & Entitlement System

## 1. Plan Matrix

| Plan | Price (Monthly) | AI Credits | Max Projects | Max Upload Size | Export Formats | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Free** | $0 | 25 credits/mo | 3 | 5 MB | Markdown, CSV, Basic PDF | Standard |
| **Plus** | $19 / mo | 300 credits/mo | 15 | 25 MB | All (.docx, .pptx, .xlsx, .pdf) | Enhanced |
| **Pro** | $49 / mo | 1,000 credits/mo | 50 | 100 MB | All + Vector SVG + API access | High |
| **Premium** | $129 / mo | 3,500 credits/mo | Unlimited | 500 MB | All + Custom Templates + White-label | Dedicated |

## 2. Server-Side Enforcement (Entitlements Guard)
- Every AI generation, file upload, or export generation executes an atomic server-side entitlement check:
  1. Verify active subscription status.
  2. Verify project count against plan limit.
  3. Verify remaining credit balance >= task cost.
  4. Verify format export permissions.
- Usage logs are committed transactionally upon task initiation and updated upon completion.

## 3. Mock Billing Provider
- Local development utilizes an abstracted mock billing engine simulating card verification, webhook issuance, subscription state transitions (`active`, `past_due`, `canceled`), and receipt generation.
