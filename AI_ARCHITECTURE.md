# Lumine — AI Engine Architecture & Guardrails

## 1. Modular AI Pipeline

```mermaid
flowchart TD
    Prompt[User Business Request] --> Classifier[Task & Intent Classifier]
    Classifier --> Router{Workflow Router}
    
    Router -->|Document| DocWorkflow[Document Engine: Pydantic Schema]
    Router -->|Presentation| DeckWorkflow[Presentation Engine: Slide Model]
    Router -->|Data/Spreadsheet| AnalyticsWorkflow[Data Engine: Statistical Summarizer]
    Router -->|Diagram| DiagramWorkflow[Diagram Engine: Mermaid & SVG AST]
    Router -->|Strategy/Research| StrategyWorkflow[Strategy Engine: Structured Fact Matrix]
    
    DocWorkflow --> ProviderGateway[AI Provider Gateway]
    DeckWorkflow --> ProviderGateway
    AnalyticsWorkflow --> ProviderGateway
    DiagramWorkflow --> ProviderGateway
    StrategyWorkflow --> ProviderGateway
    
    ProviderGateway -->|Live Key Present| GeminiAPI[Google Gemini 1.5/2.0 API]
    ProviderGateway -->|No Key / Fallback| DeterministicDemo[High-Fidelity Deterministic Engine]
    
    GeminiAPI --> Validator[Pydantic JSON Response Validator]
    DeterministicDemo --> Validator
    
    Validator --> GeneratorDispatcher[Output Synthesizers]
    GeneratorDispatcher --> FileEngine[.docx / .pptx / .xlsx / .pdf]
```

## 2. Model Selection & Strategy
- **Primary Live Provider**: Google Gemini API via official SDK/REST patterns (`gemini-1.5-flash` for high-speed drafting and classification, `gemini-1.5-pro` for deep research and financial models).
- **Zero-Key Fallback (Deterministic Demo Mode)**: If no `GEMINI_API_KEY` is supplied, Lumine transparently engages domain-expert mock engines that output realistic, structured, professional deliverables. Outputs are clearly marked in metadata as generated in Demo Mode.

## 3. Disclaimers & Ethical Guardrails
- **Financial Projections**: Include prominent notices that models reflect user assumptions and are not licensed investment or accounting advice.
- **Legal Drafts**: Explicit watermarks: "DRAFT PROPOSAL ONLY — NOT LEGALLY VALIDATED BY COUNSEL".
- **External Research Grounding**: Differentiates verified factual citations from synthesized AI interpretations.
- **Safety**: Prompt injection defense using parameter separation (never injecting unsanitized text into system instructions) and JSON schema constrained decoding.
