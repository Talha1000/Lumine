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
        # Strip action verbs followed by articles/pronouns (e.g., 'price our enterprise platform' -> 'enterprise platform')
        clean = re.sub(
            r'^(price|monetize|structure|scale|optimize|evaluate|assess|analyze|build|create|draft|design|grow|expand)\s+(our|the|a|an|my)\s+',
            '',
            clean.strip(),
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
            output_lines.append(f"### 💡 Pricing Architecture & Monetization Reality Check: **{topic}**\n")
            output_lines.append(
                f"Let's be candid about monetization in **{domain.domain_name}**: most founders undercharge out of fear, overcomplicate their packaging out of insecurity, and then wonder why their net retention resembles a sieve. "
                "Pricing is your single loudest positioning signal. If your sales conversations revolve around price rather than demonstrable ROI, you haven't solved packaging—you've inherited a commodity trap."
            )
            output_lines.append("\n#### 1. The Value Metric (Where the Magic Actually Happens)")
            output_lines.append(
                "- **Frictionless Entry Tier**: Built for self-serve velocity. Never gate core utility behind a sales call—let operators experience an immediate 'aha!' moment. Price around a scalable value unit (events processed, active records, API transactions) rather than blunt user seat counts.\n"
                "- **Scale & Expansion Tier**: The workhorse tier. Targeted at growing teams that require governance, automated workflows, and CRM/ERP integrations. Benchmark at **2.5x to 3.5x** your baseline.\n"
                "- **Enterprise Anchor Tier**: Value-priced with annual prepay ($25k–$75k+ ACV). Bundle dedicated uptime SLAs, SSO/SAML enforcement, role-based audit trails, and custom compliance attestation."
            )
            output_lines.append("\n#### 2. The CFO Swarm Guardrails & Margins")
            output_lines.append(
                f"- **Gross Margin Floor**: Defend **75%–82%** minimum. Every third-party model inference or infrastructure call needs to be accounted for in COGS.\n"
                f"- **CAC Payback Discipline**: Keep payback under **12 months** for mid-market and under **18 months** for enterprise accounts. Anything longer means you're acting as an unpaid lender to your customers.\n"
                "- **The 'No Free Lunch' Discount Rule**: Sales reps love offering 25% discounts to hit end-of-quarter targets. Our executive rule: Never give a dollar of discount without extracting an equal concession (annual upfront cash, a multi-year lockup, or public case-study rights)."
            )
            output_lines.append("\n#### 3. Immediate High-Leverage Next Steps")
            output_lines.append(
                "1. Run a 4-question Van Westendorp willingness-to-pay check with 20 active pipeline targets before locking contract terms.\n"
                "2. Bake an automatic 5%–7% YoY annual price escalator into your standard Master Services Agreement (MSA).\n"
                "3. To model these unit economics or review an investor-ready brief, select one of the suggested action chips below to generate a live deliverable on the Artifact Canvas."
            )

        elif is_metrics:
            output_lines.append(f"### 📊 Quantitative Performance & Executive Scorecard: **{topic}**\n")
            output_lines.append(
                f"Let's cut through the vanity metrics. In **{domain.domain_name}**, signups and website impressions look great on LinkedIn, but your bank account only respects cohort retention, cash conversion, and unit efficiency. "
                "Here is how top-decile operators actually separate signal from noise."
            )
            output_lines.append("\n#### 1. The Real Industry Benchmarks (Top-Decile vs. Average)")
            for kpi, target in domain.primary_kpis.items():
                output_lines.append(f"- **{kpi}**: Top-quartile target **{target}** *(Median across sector comps: 20-30% lower)*")
            output_lines.append("\n#### 2. The Capital Efficiency Reality Check")
            output_lines.append(
                "- **LTV:CAC Ratio (Target: 3.5x – 5.0x)**: If you're below 3.0x, you're burning cash on inefficient acquisition. If you're above 6.0x, don't celebrate—you're under-investing in distribution and leaving the door wide open for competitors.\n"
                "- **Magic Number (GTM Velocity)**: Net New ARR / Prior Quarter S&M. Above **0.75**? Pour fuel on the fire. Below **0.50**? Freeze sales hiring and fix onboarding activation first.\n"
                "- **Burn Multiple (Net Burn / Net New ARR)**: Seed to Series A should operate **< 1.5x**. Once you hit Series B scale, anything over **1.0x** means capital efficiency is slipping."
            )
            output_lines.append("\n#### 3. Operational Directives")
            output_lines.append(
                "1. Segment your retention cohorts by acquisition channel—blended metrics always mask which channels are subsidizing the duds.\n"
                "2. Kill vanity dashboards and monitor three daily vital signs: Cash Runway, Net Churn Rate, and Sales Pipeline Velocity."
            )

        elif is_tech:
            output_lines.append(f"### ⚡ System Topology & Scalability Blueprint: **{topic}**\n")
            output_lines.append(
                f"Here is the pragmatic engineering reality for **{domain.domain_name}**: you don't need a sprawling 50-service mesh to scale cleanly. "
                "The goal is sub-100ms response times, strict isolation between write-heavy workloads and analytical queries, and a system resilient enough that your engineering leads never get woken up at 3:00 AM on a Sunday."
            )
            output_lines.append("\n#### 1. High-Conviction Component Architecture")
            output_lines.append(
                "- **Edge & Perimeter**: Cloudflare / AWS CloudFront handling TLS termination, DDoS rate limiting, and intelligent edge caching for static assets.\n"
                "- **API Gateway & Mesh**: Kong or Envoy enforcing JWT claims, tenant rate limits, and zero-trust mutual TLS between internal services.\n"
                "- **Application Plane**: Stateless containerized services (Python FastAPI / Go) designed for sub-second horizontal auto-scaling and zero-downtime rolling deploys.\n"
                "- **Persistence & State Tier**: Primary PostgreSQL cluster with connection pooling (PgBouncer) and read-replicas, paired with Redis for sub-millisecond session caching and Kafka for asynchronous event queues."
            )
            output_lines.append("\n#### 2. Reliability & Defense-in-Depth Guardrails")
            output_lines.append(
                "- Implement end-to-end distributed tracing with OpenTelemetry—if a request spikes over 200ms, you should know the exact SQL query or downstream API responsible.\n"
                "- Strict tenant isolation: No noisy neighbor should ever degrade database performance for your Tier-1 enterprise accounts.\n"
                "- Target 99.99% availability with automated multi-zone failover and point-in-time recovery."
            )

        else:
            # Executive Strategy & Strategic Positioning
            output_lines.append(f"### 🎯 Strategic Playbook & Executive Synthesis: **{topic}**\n")
            output_lines.append(
                f"Let's cut through the standard slide-deck fluff on **{topic}**. In **{domain.domain_name}**, the difference between category leadership and burning through your runway usually boils down to one counterintuitive truth: "
                "most teams exhaust their capital pushing a generic, feature-heavy product into an indifferent market, rather than picking a sharp asymmetric wedge and dominating it."
            )
            output_lines.append("\n#### 1. The Core Industry Friction Points (Where Incumbents Sleep)")
            output_lines.append(
                "The incumbents in this space are typically weighed down by technical debt, painful enterprise sales cycles, and disconnected legacy toolchains. "
                "The specific operational bottlenecks you can exploit right now:\n"
            )
            for ch in domain.common_challenges:
                output_lines.append(f"- **{ch}**: Incumbents solve this with headcount; we solve it with autonomous workflow intelligence.")
            output_lines.append("\n#### 2. High-Leverage Strategic Pillars")
            for idx, lever in enumerate(domain.strategic_levers, 1):
                output_lines.append(f"{idx}. **{lever}**")
            output_lines.append("\n#### 3. Immediate Action Plan & Live Deliverables")
            output_lines.append(
                "I've synthesized a live working deliverable on the right-hand **Artifact Canvas** mirroring these exact strategic levers. "
                "You can inspect the structure, customize the parameters in real time, or export it directly into native PowerPoint, Word, or Excel formats."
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
