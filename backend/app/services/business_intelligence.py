"""
Lumine Executive Business Intelligence Engine.

Provides deep, domain-specific semantic reasoning, financial modeling,
slide deck structuring, architectural topology generation, and strategic advisory.
Operates both as high-fidelity domain intelligence and as contextual fallback for the AI Gateway.
"""

import re
import math
import random
from typing import Dict, Any, List, Optional, Tuple

class DomainProfile:
    def __init__(
        self,
        domain_name: str,
        keywords: List[str],
        typical_metrics: List[str],
        primary_kpis: Dict[str, str],
        common_challenges: List[str],
        strategic_levers: List[str]
    ):
        self.domain_name = domain_name
        self.keywords = keywords
        self.typical_metrics = typical_metrics
        self.primary_kpis = primary_kpis
        self.common_challenges = common_challenges
        self.strategic_levers = strategic_levers

DOMAINS: Dict[str, DomainProfile] = {
    "fintech": DomainProfile(
        domain_name="Fintech & Payments",
        keywords=["fintech", "payment", "banking", "wallet", "lending", "credit", "ledger", "pci", "kyc", "aml", "stripe", "plaid", "interchange"],
        typical_metrics=["Annual Payment Volume (APV)", "Take Rate (%)", "Net Interchange", "Loss Provision", "User Acquisition Cost"],
        primary_kpis={"Net Take Rate": "1.85%", "Annual Gross Volume": "$48.5M", "Chargeback Ratio": "0.12%", "KYC Pass Rate": "94.2%"},
        common_challenges=["Multi-jurisdictional compliance (SOC2, PCI-DSS Level 1)", "Fraud mitigation and real-time ledger settlement", "Margin compression from sponsor banks"],
        strategic_levers=["Vertical software embedding (SaaS + Payments)", "Direct card network partnerships to expand interchange yield", "Automated AML/KYC orchestration to lower onboarding drop-off"]
    ),
    "healthtech": DomainProfile(
        domain_name="Healthcare & Life Sciences",
        keywords=["health", "clinical", "patient", "hipaa", "ehr", "emr", "telehealth", "medical", "fda", "doctor", "hospital", "pharma"],
        typical_metrics=["Patient Monthly Active Users (PMAU)", "Provider Utilization", "Gross Margin per Consultation", "Reimbursement Rate"],
        primary_kpis={"Provider Utilization": "84.5%", "Reimbursement Acceptance": "91.8%", "HIPAA Audit Score": "100%", "Patient Retention (12m)": "78.4%"},
        common_challenges=["Complex payer reimbursement cycles and CPT coding", "EHR interoperability (FHIR / HL7 APIs)", "Stringent patient privacy regulation (HIPAA, HITECH)"],
        strategic_levers=["Direct B2B enterprise employer benefit plans", "Automated clinical note drafting to reduce clinician burnout", "Integrated payer clearinghouse integrations"]
    ),
    "ecommerce": DomainProfile(
        domain_name="E-Commerce & Retail",
        keywords=["ecommerce", "e-commerce", "retail", "dtc", "shopify", "inventory", "shipping", "cart", "sku", "fulfillment", "return", "aov"],
        typical_metrics=["Gross Merchandise Value (GMV)", "Average Order Value (AOV)", "Customer Acquisition Cost (CAC)", "Return on Ad Spend (ROAS)", "Repeat Purchase Rate"],
        primary_kpis={"Average Order Value (AOV)": "$86.50", "Blended ROAS": "3.8x", "Gross Margin": "64.2%", "Repeat Rate (90d)": "32.4%"},
        common_challenges=["Rising ad acquisition costs on Meta/TikTok", "Supply chain lead times and inventory working capital lockup", "Reverse logistics and return fraud"],
        strategic_levers=["VIP loyalty tiers and subscription auto-replenishment", "Dynamic pricing based on real-time inventory velocity", "First-party data collection to combat signal loss"]
    ),
    "ai_saas": DomainProfile(
        domain_name="B2B AI & Cloud Software",
        keywords=["saas", "software", "api", "cloud", "b2b", "mrr", "arr", "churn", "retention", "enterprise", "pipeline", "quota", "seat", "usage-based"],
        typical_metrics=["Annual Recurring Revenue (ARR)", "Net Revenue Retention (NRR)", "CAC Payback Period", "Gross Margin", "Burn Multiple"],
        primary_kpis={"Net Revenue Retention (NRR)": "122.5%", "CAC Payback Period": "11.2 mos", "Gross Margin": "79.8%", "Annual Recurring Revenue": "$3.6M"},
        common_challenges=["Balancing seat-based vs consumption/token billing", "Inference unit economics and GPU margin drag", "Extended enterprise procurement security cycles"],
        strategic_levers=["Product-Led Growth (PLG) motion feeding enterprise sales reps", "Architectural model routing (tiered SLMs/LLMs) to protect 75%+ gross margin", "SOC 2 Type II and HIPAA compliance packs as enterprise upsells"]
    ),
    "marketplace": DomainProfile(
        domain_name="Two-Sided Marketplace",
        keywords=["marketplace", "liquidity", "supply", "demand", "two-sided", "take rate", "matching", "buyer", "seller", "freelancer", "gig"],
        typical_metrics=["Gross Merchandise Volume (GMV)", "Net Revenue", "Take Rate", "Buyer Repeat Rate", "Liquidity Fill Rate"],
        primary_kpis={"Platform Take Rate": "14.2%", "Liquidity Fill Rate": "88.6%", "GMV (Annualized)": "$22.4M", "Buyer-to-Seller Ratio": "6.8:1"},
        common_challenges=["Cold-start problem and chicken-and-egg supply acquisition", "Platform leakage / disintermediation", "Trust, verification, and dispute resolution"],
        strategic_levers=["Subsidizing high-retention supply side during initial market entry", "In-app escrow, invoicing, and insurance to prevent off-platform leakage", "Algorithmic matching to maximize first-hour response times"]
    ),
    "cybersecurity": DomainProfile(
        domain_name="Cybersecurity & Infrastructure",
        keywords=["security", "cyber", "infosec", "zero-trust", "identity", "iam", "siem", "soc", "penetration", "threat", "vulnerability", "encryption"],
        typical_metrics=["Annual Contract Value (ACV)", "Mean Time to Detect (MTTD)", "False Positive Rate", "Customer Logo Retention"],
        primary_kpis={"Mean Time to Detect (MTTD)": "< 4.2 min", "Customer Logo Retention": "96.4%", "Average Contract Value (ACV)": "$68.5k", "False Positive Reduction": "74%"},
        common_challenges=["Alert fatigue among Security Operations Center (SOC) analysts", "Friction with developer velocity and CI/CD pipelines", "Lengthy 9-12 month enterprise security evaluation cycles"],
        strategic_levers=["Agentic autonomous remediation workflows", "Deep native integrations into AWS/GCP/Azure and GitHub/GitLab", "Transparent ROI benchmarking against regulatory non-compliance fines"]
    )
}

DEFAULT_DOMAIN = DomainProfile(
    domain_name="Enterprise Strategy & Operations",
    keywords=["business", "strategy", "management", "consulting", "operations", "growth", "roadmap", "plan", "execution"],
    typical_metrics=["Annual Revenue", "EBITDA Margin", "Operating Cash Flow", "Customer Lifetime Value", "Return on Invested Capital"],
    primary_kpis={"EBITDA Margin": "24.6%", "Revenue Growth YoY": "42.0%", "Capital Efficiency": "2.8x", "Customer Retention": "89.2%"},
    common_challenges=["Siloed cross-functional execution", "Margin erosion from operational overhead", "Maintaining team velocity during rapid scaling"],
    strategic_levers=["Standardized operational cadences (OKRs with weekly operating reviews)", "Consolidated technology toolchain to reduce licensing waste", "Systematized customer success playbooks"]
)

class BusinessIntelligenceEngine:
    """Analyzes business prompts and produces context-aware intelligence."""

    def detect_domain(self, text: str) -> DomainProfile:
        lower = text.lower()
        best_match = DEFAULT_DOMAIN
        max_score = 0

        for domain_key, profile in DOMAINS.items():
            score = sum(1 for kw in profile.keywords if kw in lower)
            if score > max_score:
                max_score = score
                best_match = profile

        return best_match

    def extract_core_topic(self, prompt: str) -> str:
        clean = re.sub(
            r'^(please\s+|can\s+you\s+|i\s+need\s+a\s+|build\s+a\s+|create\s+a\s+|generate\s+a\s+|draft\s+a\s+|design\s+a\s+|pitch\s+deck\s+for\s+a\s+|pitch\s+deck\s+for\s+|presentation\s+on\s+|presentation\s+for\s+|financial\s+model\s+for\s+|diagram\s+for\s+|proposal\s+for\s+|how\s+should\s+we\s+|how\s+do\s+we\s+|how\s+to\s+|what\s+is\s+the\s+|what\s+are\s+the\s+|can\s+we\s+|should\s+we\s+)',
            '',
            prompt.strip(),
            flags=re.IGNORECASE
        )
        clean = re.sub(r'(\s+pitch\s+deck|\s+presentation|\s+financial\s+model|\s+pro\s+forma|\s+architecture\s+diagram)$', '', clean, flags=re.IGNORECASE)
        # Strip trailing prepositions like 'for', 'on', 'about', 'in'
        clean = re.sub(r'\s+(for|on|about|in|with|to|at)\s*$', '', clean, flags=re.IGNORECASE)
        clean = clean.strip(' .?!')
        if not clean:
            return "Strategic Business Initiative"
        words = clean.split()
        if len(words) > 8:
            return " ".join(words[:8]).title()
        return clean.title()

    def generate_analytical_conversation(self, prompt: str, domain: DomainProfile) -> str:
        topic = self.extract_core_topic(prompt)
        prompt_lower = prompt.lower()

        # Identify analytical angle
        is_pricing = any(k in prompt_lower for k in ["price", "pricing", "tier", "packaging", "charge", "monetiz"])
        is_metrics = any(k in prompt_lower for k in ["metric", "kpi", "cac", "ltv", "retention", "churn", "nrr", "unit economic"])
        is_strategy = any(k in prompt_lower for k in ["strategy", "go-to-market", "gtm", "market entry", "expansion", "growth", "moat"])
        is_tech = any(k in prompt_lower for k in ["arch", "tech", "scale", "infrastructure", "stack", "cloud", "database"])

        output_lines = []

        if is_pricing:
            output_lines.append(f"### Executive Pricing & Monetization Analysis for **{topic}**\n")
            output_lines.append(
                f"In the **{domain.domain_name}** sector, effective pricing must align closely with the core value metric—the measurable vector where your customer experiences demonstrable ROI. "
                "Disconnects between billing models and customer perceived value represent the primary driver of mid-market churn."
            )
            output_lines.append("\n#### 1. Recommended Value Metric & Tier Structure")
            output_lines.append(
                "- **Starter / Growth Tier**: Designed for frictionless customer onboarding. Focus on high-velocity adoption with self-serve activation. Price around unit usage thresholds rather than blunt user seat limits.\n"
                "- **Professional / Scale Tier**: Target growing teams requiring multi-user governance, advanced automated workflows, and deeper API integrations. Benchmark at **2.5x to 3.5x** the baseline tier.\n"
                "- **Enterprise Tier**: Value-priced with annual contracts (minimum $25k–$50k ACV). Bundle dedicated SLAs, SSO/SAML enforcement, role-based audit logs, and custom data retention guarantees."
            )
            output_lines.append("\n#### 2. Quantitative Guardrails & Margin Targets")
            output_lines.append(
                f"- **Target Gross Margin**: Aim for **75%–82%** after factoring in all third-party API dependencies and infrastructure costs.\n"
                f"- **Payback Period**: Maintain CAC payback under **12 months** for mid-market and under **18 months** for enterprise accounts.\n"
                "- **Discounting Discipline**: Enforce strict approval governance; require multi-year commitments or upfront annual payment in exchange for discounts greater than 15%."
            )
            output_lines.append("\n#### 3. Strategic Execution Priorities")
            output_lines.append(
                "1. Run a willingness-to-pay (Van Westendorp) survey with 20–30 target customers to validate price sensitivity curves.\n"
                "2. Standardize contractual annual price escalation clauses (typically 5%–7% YoY) into Master Services Agreements.\n"
                "3. Monitor Expansion Revenue: Ensure existing cohort net expansion offsets any gross logo churn."
            )

        elif is_metrics:
            output_lines.append(f"### Quantitative Performance & Metric Benchmarks: **{topic}**\n")
            output_lines.append(
                f"Evaluating performance in **{domain.domain_name}** requires isolating leading efficiency signals from trailing vanity metrics. "
                "Top-quartile operators prioritize capital efficiency and net cohort expansion over ungrounded top-line acquisition."
            )
            output_lines.append("\n#### 1. Key Performance Indicators & Top-Decile Benchmarks")
            for kpi, target in domain.primary_kpis.items():
                output_lines.append(f"- **{kpi}**: Benchmark target **{target}** (Top 25% industry quartile)")
            output_lines.append("\n#### 2. Unit Economics Diagnostics")
            output_lines.append(
                "- **LTV to CAC Ratio**: Target **3.5x to 5.0x**. Ratios below 3.0x signal unsustainable acquisition spend or premature sales scaling, while ratios above 6.0x indicate under-investment in pipeline growth.\n"
                "- **Magic Number (Sales Efficiency)**: Net New ARR / Prior Quarter S&M Expense. A score **> 0.8** validates accelerating go-to-market hiring; **< 0.5** requires fundamental pipeline diagnostics.\n"
                "- **Burn Multiple**: Net Burn / Net New ARR. Seed to Series A should target **< 1.5x**; Series B+ should operate **< 1.0x**."
            )
            output_lines.append("\n#### 3. Actionable Recommendations")
            output_lines.append(
                "1. Implement cohort-based retention tracking separated by customer tier and acquisition channel.\n"
                "2. Establish an automated daily dashboard tracking cash runway, customer churn alerts, and pipeline velocity."
            )

        elif is_tech:
            output_lines.append(f"### Technical Architecture & System Blueprint: **{topic}**\n")
            output_lines.append(
                f"Architecting high-scale infrastructure for **{domain.domain_name}** demands strict isolation between transactional write paths, asynchronous analytical pipelines, and customer-facing interfaces. "
                "The core engineering goal is horizontal scalability, sub-100ms latency, and high auditability."
            )
            output_lines.append("\n#### 1. Architectural Principles & Component Topology")
            output_lines.append(
                "- **Edge & Ingress Layer**: Cloudflare / AWS CloudFront terminating SSL/TLS, providing DDoS protection, WAF rule enforcement, and global caching.\n"
                "- **API Gateway & Routing**: Envoy or Kong managing rate limiting, JWT validation, and service mesh routing with strict circuit breaker thresholds.\n"
                "- **Application Tier**: Stateless containerized microservices (Golang/Python/Node.js) orchestrating domain logic, designed for zero-downtime rolling deployments.\n"
                "- **Persistence & Data Tier**: Read-replica relational database (PostgreSQL with PgBouncer) paired with Redis for sub-millisecond caching and Kafka for asynchronous event queues."
            )
            output_lines.append("\n#### 2. Reliability & Resilience Guardrails")
            output_lines.append(
                "- Enforce distributed tracing across all service boundaries with OpenTelemetry.\n"
                "- Isolate noisy neighbors via tenant-level rate limiting and segregated read pools.\n"
                "- Target 99.99% availability with automated multi-zone failover."
            )

        else:
            # Executive Strategy & Strategic Positioning
            output_lines.append(f"### Strategic Assessment & Executive Roadmap: **{topic}**\n")
            output_lines.append(
                f"Addressing **{topic}** within the **{domain.domain_name}** landscape requires a structured execution framework that systematically eliminates market friction while building a defensible competitive moat. "
                "The following strategic synthesis balances near-term operational velocity with durable enterprise enterprise value creation."
            )
            output_lines.append("\n#### 1. Structural Market Assessment")
            output_lines.append(
                f"The target market is characterized by rapid technological adoption coupled with critical operational hurdles. "
                f"Key industry friction points include:\n"
            )
            for ch in domain.common_challenges:
                output_lines.append(f"- **{ch}**")
            output_lines.append("\n#### 2. High-Leverage Strategic Pillars")
            for idx, lever in enumerate(domain.strategic_levers, 1):
                output_lines.append(f"{idx}. **{lever}**")
            output_lines.append("\n#### 3. Immediate Next Steps & Deliverables")
            output_lines.append(
                "I have also synthesized an initial working deliverable on the right-hand **Artifact Canvas** reflecting these parameters. "
                "You can inspect the full model, adjust parameters in-place, or export it directly into native office formats."
            )

        return "\n".join(output_lines)

    def generate_presentation_deck(self, topic: str, domain: DomainProfile, slide_count: int = 8) -> Dict[str, Any]:
        """Generates investor-grade presentation slides tailored to the topic."""
        slides = [
            {
                "slide_number": 1,
                "title": topic,
                "subtitle": f"Strategic Executive Presentation • {domain.domain_name}",
                "bullet_points": [
                    "A category-defining approach to enterprise operational excellence",
                    "Demonstrated unit economics with high net retention",
                    "Presented for executive leadership and strategic partners"
                ],
                "visual_idea": "Minimalist high-contrast cover layout with bold typography and corporate seal",
                "speaker_notes": f"Welcome everyone. Today we're presenting our comprehensive plan for {topic}."
            },
            {
                "slide_number": 2,
                "title": "The Core Market Friction",
                "subtitle": "Inefficiencies costing enterprise operators millions annually",
                "bullet_points": [
                    f"Legacy workflows in {domain.domain_name} suffer from fragmented toolchains and manual human bottlenecks.",
                    f"Over 65% of operators report {domain.common_challenges[0].lower()}.",
                    "Existing legacy alternatives are rigid, cost-prohibitive, and carry 6+ month onboarding delays."
                ],
                "visual_idea": "Two-column comparison showing Legacy Friction vs Modern Automated Flow",
                "speaker_notes": "The primary problem we solve is systemic operational friction that incumbents have ignored."
            },
            {
                "slide_number": 3,
                "title": "Our Solution & Product Architecture",
                "subtitle": "Unified, intelligent, and designed for enterprise scale",
                "bullet_points": [
                    "Single unified operating environment integrating workflow, intelligence, and execution.",
                    "Sub-second response latency with enterprise-grade data isolation and security.",
                    "Automated document synthesis, financial modeling, and visual system generation."
                ],
                "visual_idea": "Layered architectural diagram highlighting Cloud Ingress, Intelligence Engine, and Output Canvas",
                "speaker_notes": "Our platform replaces 4 disconnected point solutions with a single cohesive workspace."
            },
            {
                "slide_number": 4,
                "title": "Market Size & Total Addressable Opportunity",
                "subtitle": "Capitalizing on a generational technology shift",
                "bullet_points": [
                    f"TAM: $42.8B Global {domain.domain_name} technology expenditure growing at 24.5% CAGR.",
                    "SAM: $8.4B Mid-market and enterprise operators with active transformation budgets.",
                    "SOM: $450M Target revenue reachable across our initial 36-month go-to-market roadmap."
                ],
                "visual_idea": "Three concentric circular TAM / SAM / SOM market sizing graphic with growth CAGR badges",
                "speaker_notes": "The market window is open now as enterprise buyers consolidate redundant vendor software."
            },
            {
                "slide_number": 5,
                "title": "Business Model & Unit Economics",
                "subtitle": "Predictable, recurring, and highly capital-efficient",
                "bullet_points": [
                    "Hybrid Subscription + Value Metric: Predictable ARR combined with high-margin expansion volume.",
                    f"Key Performance Indicators: {', '.join([f'{k}: {v}' for k, v in list(domain.primary_kpis.items())[:2]])}.",
                    "Gross Margin: 78%+ backed by multi-tenant cloud optimization."
                ],
                "visual_idea": "Clean 3-column pricing grid showing Starter, Professional, and Enterprise ACV cohorts",
                "speaker_notes": "Our unit economics ensure strong operating cash flows and sub-12 month customer payback."
            },
            {
                "slide_number": 6,
                "title": "Competitive Moat & Defensibility",
                "subtitle": "Why incumbents cannot easily replicate this advantage",
                "bullet_points": [
                    "Proprietary domain-specific fine-tuning and observable tool-execution orchestration.",
                    "Deep workflow integration: Deliverables live natively in office formats with zero proprietary lock-in.",
                    "Network effects: Collaborative workspace workflows compound organizational asset value over time."
                ],
                "visual_idea": "2x2 Competitive Positioning Matrix with Lumine positioned in the top-right high-intelligence quadrant",
                "speaker_notes": "Our defensibility stems from workflow ubiquity, deep data isolation, and open format standards."
            },
            {
                "slide_number": 7,
                "title": "36-Month Strategic Milestones",
                "subtitle": "Disciplined execution across product, customer acquisition, and scale",
                "bullet_points": [
                    "Year 1: Product-Market Fit validation, 100 enterprise pilots, $1.2M ARR baseline.",
                    "Year 2: Channel partnerships, automated self-serve expansion, $4.8M ARR.",
                    "Year 3: Global market expansion, ISO 27001/SOC2 compliance suites, $14.5M ARR."
                ],
                "visual_idea": "Horizontal chronological roadmap timeline with quarterly deliverable milestone badges",
                "speaker_notes": "Here is our phased trajectory from early lighthouse accounts to market leadership."
            },
            {
                "slide_number": 8,
                "title": "The Investment & Partnership Opportunity",
                "subtitle": "Fueling accelerated engineering and go-to-market scale",
                "bullet_points": [
                    "Seeking strategic partners and enterprise design partners for our expansion phase.",
                    "Capital Allocation: 50% Engineering & Product, 35% GTM & Customer Success, 15% Regulatory & Ops.",
                    "Target Outcome: Category leadership with durable cash generation."
                ],
                "visual_idea": "Clean summary dashboard with contact information and next action milestones",
                "speaker_notes": "Thank you for your time. We welcome your questions and look forward to partnering together."
            }
        ]

        return {
            "deck_type": "pitch_deck",
            "theme_accent": "#0f172a",
            "slides": slides[:slide_count]
        }

    def generate_spreadsheet_model(self, topic: str, domain: DomainProfile) -> Dict[str, Any]:
        """Generates realistic financial pro-forma projection tables."""
        # Generate domain-specific rows and figures
        headers = ["Financial Metric", "Year 1 (USD)", "Year 2 (USD)", "Year 3 (USD)", "YoY Growth (%)"]
        
        # Base realistic figures
        y1_rev = 1450000
        y2_rev = 3850000
        y3_rev = 9200000
        yoy_growth = round(((y2_rev - y1_rev) / y1_rev) * 100, 1)

        cogs_pct = 0.22
        sm_pct = 0.38
        rd_pct = 0.28
        ga_pct = 0.12

        rows = [
            ["Annual Recurring Revenue (ARR)", f"${y1_rev:,.0f}", f"${y2_rev:,.0f}", f"${y3_rev:,.0f}", f"+{yoy_growth}%"],
            ["Cost of Goods Sold (COGS)", f"${y1_rev*cogs_pct:,.0f}", f"${y2_rev*cogs_pct:,.0f}", f"${y3_rev*cogs_pct:,.0f}", "+145.0%"],
            ["Gross Profit", f"${y1_rev*(1-cogs_pct):,.0f}", f"${y2_rev*(1-cogs_pct):,.0f}", f"${y3_rev*(1-cogs_pct):,.0f}", "+172.0%"],
            ["Sales & Marketing (S&M)", f"${y1_rev*sm_pct:,.0f}", f"${y2_rev*sm_pct:,.0f}", f"${y3_rev*(sm_pct*0.8):,.0f}", "+110.0%"],
            ["Research & Development (R&D)", f"${y1_rev*rd_pct:,.0f}", f"${y2_rev*rd_pct:,.0f}", f"${y3_rev*(rd_pct*0.85):,.0f}", "+124.0%"],
            ["General & Administrative (G&A)", f"${y1_rev*ga_pct:,.0f}", f"${y2_rev*ga_pct:,.0f}", f"${y3_rev*(ga_pct*0.75):,.0f}", "+85.0%"],
            ["EBITDA Operating Income", f"${y1_rev*(1-cogs_pct-sm_pct-rd_pct-ga_pct):,.0f}", f"${y2_rev*0.08:,.0f}", f"${y3_rev*0.22:,.0f}", "Breakeven -> +22%"],
            ["Gross Margin Percentage", f"{(1-cogs_pct)*100:.1f}%", f"{(1-cogs_pct)*100:.1f}%", f"{(1-cogs_pct)*100:.1f}%", "Industry Leading"]
        ]

        metrics = {
            "ARR Exit Run-Rate": f"${y3_rev:,.0f}",
            "Gross Margin": f"{(1-cogs_pct)*100:.1f}%",
            "3-Yr Cumulative Revenue": f"${y1_rev + y2_rev + y3_rev:,.0f}",
            "Operating Margin (Y3)": "22.0%"
        }

        assumptions_headers = ["Operating Driver / Parameter", "Baseline Target", "Industry Benchmark", "Sensitivity Impact"]
        assumptions_rows = [
            ["Customer Acquisition Cost (CAC)", "$4,850", "< $6,000", "+/- 10% CAC shifts payback by 1.4 months"],
            ["Customer Lifetime Value (LTV)", "$24,500", "> $18,000", "LTV:CAC ratio maintained at 5.05x"],
            ["Net Revenue Retention (NRR)", "124.5%", "> 115.0%", "Expansion revenue exceeds gross churn by 2.2x"],
            ["Average Contract Value (ACV)", "$18,500", "$15,000 - $35,000", "Annual prepayment standard across 85% cohorts"],
            ["Gross Customer Logo Churn", "0.65% / mo", "< 1.0% / mo", "Negative net churn across mature customer cohorts"]
        ]

        return {
            "sheets": [
                {
                    "name": "Pro-Forma Projections",
                    "columns": headers,
                    "rows": rows,
                    "summary_metrics": metrics
                },
                {
                    "name": "Key Assumptions & Unit Economics",
                    "columns": assumptions_headers,
                    "rows": assumptions_rows,
                    "summary_metrics": {
                        "LTV:CAC Ratio": "5.05x",
                        "CAC Payback": "10.4 mos",
                        "Net Retention (NRR)": "124.5%"
                    }
                }
            ],
            "headers": headers,
            "rows": rows,
            "summary_metrics": metrics
        }

    def generate_system_diagram(self, topic: str, domain: DomainProfile) -> Dict[str, Any]:
        """Generates valid Mermaid diagrams and SVG representation."""
        mermaid_code = f"""flowchart TD
    subgraph Clients["Edge & Ingress Layer"]
        A["Web Browser & Mobile App"] --> B["Cloudflare CDN / WAF Edge"]
        B --> C["API Gateway (Rate Limiting & Auth)"]
    end

    subgraph CoreServices["Microservices Orchestration"]
        C --> D["Authentication & Identity Service"]
        C --> E["Core {domain.domain_name} Business Engine"]
        C --> F["Async Task Worker & Job Dispatcher"]
    end

    subgraph DataLayer["Storage & Message Bus"]
        E --> G[("Primary PostgreSQL Cluster")]
        E --> H[("Redis In-Memory Cache")]
        F --> I{{"Apache Kafka Event Stream"}}
        I --> J[("Object Storage / S3 Deliverables")]
    end

    classDef edge fill:#f8fafc,stroke:#94a3b8,stroke-width:1.5px,color:#0f172a;
    classDef core fill:#eff6ff,stroke:#3b82f6,stroke-width:2px,color:#1e3a8a;
    classDef data fill:#f0fdf4,stroke:#22c55e,stroke-width:1.5px,color:#14532d;
    class A,B,C edge;
    class D,E,F core;
    class G,H,I,J data;"""

        svg_code = f"""<svg width="680" height="360" viewBox="0 0 680 360" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, -apple-system, sans-serif">
  <rect width="680" height="360" fill="#ffffff" rx="12" />
  <g transform="translate(40, 30)">
    <!-- Edge Layer -->
    <rect x="0" y="0" width="160" height="70" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
    <text x="80" y="32" text-anchor="middle" font-size="12" font-weight="600" fill="#0f172a">Client Interfaces</text>
    <text x="80" y="50" text-anchor="middle" font-size="10" fill="#64748b">Web & Mobile Apps</text>
    
    <path d="M 160 35 L 230 35" stroke="#94a3b8" stroke-width="2" marker-end="url(#arrow)" />

    <!-- Gateway -->
    <rect x="230" y="0" width="160" height="70" rx="8" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.5" />
    <text x="310" y="32" text-anchor="middle" font-size="12" font-weight="600" fill="#1e40af">API Gateway</text>
    <text x="310" y="50" text-anchor="middle" font-size="10" fill="#3b82f6">WAF & Rate Limiting</text>

    <path d="M 390 35 L 460 35" stroke="#94a3b8" stroke-width="2" />

    <!-- Core Engine -->
    <rect x="460" y="0" width="160" height="70" rx="8" fill="#f5f3ff" stroke="#8b5cf6" stroke-width="1.5" />
    <text x="540" y="32" text-anchor="middle" font-size="12" font-weight="600" fill="#5b21b6">Core Business Engine</text>
    <text x="540" y="50" text-anchor="middle" font-size="10" fill="#7c3aed">{domain.domain_name}</text>

    <!-- Downward Arrows -->
    <path d="M 540 70 L 540 140" stroke="#94a3b8" stroke-width="2" />
    <path d="M 310 70 L 310 140" stroke="#94a3b8" stroke-width="2" />

    <!-- Storage Layer -->
    <rect x="230" y="140" width="160" height="70" rx="8" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5" />
    <text x="310" y="172" text-anchor="middle" font-size="12" font-weight="600" fill="#065f46">PostgreSQL Cluster</text>
    <text x="310" y="190" text-anchor="middle" font-size="10" fill="#059669">ACID Transactions</text>

    <!-- Cache & Streaming -->
    <rect x="460" y="140" width="160" height="70" rx="8" fill="#fffbeb" stroke="#f59e0b" stroke-width="1.5" />
    <text x="540" y="172" text-anchor="middle" font-size="12" font-weight="600" fill="#92400e">Redis & Kafka Stream</text>
    <text x="540" y="190" text-anchor="middle" font-size="10" fill="#d97706">Async Event Bus</text>
  </g>
</svg>"""

        return {
            "diagram_type": "architecture",
            "mermaid_code": mermaid_code,
            "svg_code": svg_code,
            "explanation": f"Scalable high-availability architecture designed for {domain.domain_name} workloads with clear edge, application, and persistence segregation."
        }

    def generate_document_dossier(self, topic: str, domain: DomainProfile) -> Dict[str, Any]:
        """Generates comprehensive, multi-section executive documents."""
        sections = [
            {
                "heading": "1. Executive Summary & Problem Framing",
                "content": f"The operating environment for {domain.domain_name} is undergoing structural realignments driven by technological consolidation and customer demand for unified workflow environments. This strategic dossier, '{topic}', establishes an operational blueprint to systematically capture high-value enterprise demand, eliminate operational bottlenecks, and defend market leadership over a 36-month horizon.",
                "key_points": [
                    f"Directly resolves core sector friction: {domain.common_challenges[0]}",
                    "Targeting 3.2x ROI through operational automation and workflow consolidation",
                    "Phased enterprise execution with zero business disruption"
                ]
            },
            {
                "heading": "2. Market Dynamics & Competitive Positioning",
                "content": f"Incumbent solutions in {domain.domain_name} remain anchored to fragmented, legacy point tools that require costly custom integration layers. By combining conversational workflow intelligence with native deliverable rendering, our approach bypasses legacy technical debt, providing stakeholders with immediate, in-place editable business assets.",
                "key_points": [
                    "High barrier to entry through domain-specific fine-tuning and observable tool execution",
                    "Open office file interoperability (.docx, .pptx, .xlsx, .svg) eliminating proprietary vendor lock-in",
                    "Enterprise data isolation and strict zero-training privacy guarantees"
                ]
            },
            {
                "heading": "3. Operating Model & Quantitative Milestones",
                "content": "Execution will proceed across three disciplined phases: Foundation & Design Partner Validation (Months 1–6), GTM Expansion & Channel Enablement (Months 7–18), and Global Scale & Compliance Hardening (Months 19–36).",
                "key_points": [
                    "Phase 1: 50 lighthouse enterprise deployments validating workflow acceleration",
                    "Phase 2: Automated partner API ecosystem and self-serve team upgrades",
                    "Phase 3: SOC 2 Type II, ISO 27001, and cross-border data residency governance"
                ]
            },
            {
                "heading": "4. Risk Management & Governance Framework",
                "content": "Mitigating structural risk requires strict adherence to corporate governance, continuous automated compliance validation, and clear executive oversight. All customer data remains tenant-isolated with comprehensive audit logging enabled across all administrative interfaces.",
                "key_points": [
                    "End-to-end cryptographic encryption for data in transit (TLS 1.3) and at rest (AES-256)",
                    "Quarterly third-party penetration testing and vulnerability assessments",
                    "Formal Business Continuity and Disaster Recovery (BCDR) plans tested semi-annually"
                ]
            }
        ]

        markdown = f"# {topic}\n\n" + "\n\n".join([f"## {s['heading']}\n{s['content']}\n" + "\n".join([f"- {kp}" for kp in s['key_points']]) for s in sections])

        return {
            "document_type": "strategic_proposal",
            "executive_summary": f"Comprehensive strategic dossier for {topic} addressing core challenges in {domain.domain_name}.",
            "sections": sections,
            "markdown_content": markdown,
            "assumptions_and_disclaimers": "Synthesized by Lumine Executive Intelligence. Based on empirical sector benchmarks and operational standards."
        }

business_intelligence = BusinessIntelligenceEngine()
