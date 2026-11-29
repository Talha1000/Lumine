# Lumine — Internationalization & Multi-Locale Architecture

## 1. Supported Languages

| Code | Language | Script Type | Direction | Default Currency | Date Format |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `en` | English | Latin | LTR | USD ($) | MM/DD/YYYY |
| `zh` | Simplified Chinese (简体中文) | Han | LTR | CNY (¥) | YYYY-MM-DD |
| `es` | Spanish (Español) | Latin | LTR | EUR (€) / USD ($) | DD/MM/YYYY |
| `hi` | Hindi (हिन्दी) | Devanagari | LTR | INR (₹) | DD/MM/YYYY |
| `ar` | Arabic (العربية) | Arabic | RTL | AED / SAR / USD | DD/MM/YYYY |
| `fr` | French (Français) | Latin | LTR | EUR (€) | DD/MM/YYYY |
| `pt` | Portuguese (Português) | Latin | LTR | BRL (R$) / EUR (€) | DD/MM/YYYY |
| `bn` | Bengali (বাংলা) | Bengali | LTR | BDT (৳) / INR (₹) | DD/MM/YYYY |
| `ja` | Japanese (日本語) | Kanji/Kana | LTR | JPY (¥) | YYYY/MM/DD |
| `de` | German (Deutsch) | Latin | LTR | EUR (€) | DD.MM.YYYY |

## 2. Right-to-Left (RTL) Implementation Strategy
- Arabic triggers `dir="rtl"` on `<html>`.
- Tailored CSS uses CSS Logical Properties: `margin-inline-start`, `padding-inline-start`, `text-align: start`, flexbox direction inversion, and mirror icon rotation where directional intent is indicated (e.g., arrow chevrons).

## 3. Separation of Concerns
- **Interface Language**: Translates the navigation, buttons, labels, error messages, and modals.
- **Generation Language**: Parameter passed to the AI engine specifying the linguistic target for generated business proposals, presentations, or analyses. A user can use an English interface to draft a Chinese proposal or Arabic executive summary.
