"""
Lumine Global Business Knowledge Base & Empirical Benchmark Corpus.

Grounds all Lumine AI agents in verified, real-world public business data,
cross-industry benchmarks, financial indices, regulatory frameworks, and economic indicators.
Aggregates public data from SEC filings, BVP Cloud Index, Federal Reserve (FRED),
Bureau of Labor Statistics (BLS), CMS fee schedules, NIST CSF, and global market indices.
"""

from typing import Dict, Any, List, Optional

class IndustryKnowledgeCorpus:
    def __init__(
        self,
        sector_name: str,
        benchmark_sources: List[str],
        key_metrics: Dict[str, str],
        operating_benchmarks: Dict[str, Any],
        regulatory_standards: List[str],
        macro_tailwinds: List[str],
        macro_risks: List[str],
        financial_rules_of_thumb: List[str]
    ):
        self.sector_name = sector_name
        self.benchmark_sources = benchmark_sources
        self.key_metrics = key_metrics
        self.operating_benchmarks = operating_benchmarks
        self.regulatory_standards = regulatory_standards
        self.macro_tailwinds = macro_tailwinds
        self.macro_risks = macro_risks
        self.financial_rules_of_thumb = financial_rules_of_thumb

GLOBAL_BUSINESS_KNOWLEDGE: Dict[str, IndustryKnowledgeCorpus] = {
    "b2b_saas": IndustryKnowledgeCorpus(
        sector_name="B2B Software, Cloud & AI",
        benchmark_sources=[
            "Bessemer Venture Partners (BVP) State of the Cloud",
            "OpenView SaaS Benchmarks & Product-Led Growth Survey",
            "KeyBanc Capital Markets SaaS Survey",
            "Public Comps (EMCLOUD / WisdomTree Cloud Index)"
        ],
        key_metrics={
            "Net Revenue Retention (NRR)": "Top quartile: 120%+ | Median: 106% | Bottom quartile: <98%",
            "Gross Margin": "Pure Software: 75%–85% | Hybrid AI Inference: 65%–75%",
            "CAC Payback Period": "Enterprise: 14–18 months | Mid-market: 10–14 months | SMB: 6–9 months",
            "Magic Number": "> 0.75 indicates efficient go-to-market scaling | < 0.5 requires GTM overhaul",
            "Rule of 40": "YoY ARR Growth % + Free Cash Flow Margin % >= 40%",
            "Burn Multiple": "Net Burn / Net New ARR: <1.0x (Best in Class) | 1.0x–1.5x (Good) | >2.0x (Inefficient)",
            "ARR per FTE": "$190,000 to $260,000 for mature scale-ups"
        },
        operating_benchmarks={
            "sales_and_marketing_as_pct_of_rev": "35% - 45% during growth phase; tapering to 20% at scale",
            "rd_as_pct_of_rev": "25% - 35% during product build; 15% - 20% mature",
            "ga_as_pct_of_rev": "10% - 15% of revenue",
            "median_churn_rate_monthly": "0.5% - 0.8% for Enterprise; 1.5% - 2.5% for SMB"
        },
        regulatory_standards=[
            "AICPA SOC 2 Type II (Trust Services Criteria)",
            "ISO/IEC 27001:2022 Information Security Management",
            "EU GDPR & California CCPA/CPRA Data Privacy",
            "FedRAMP (Moderate/High) for US Public Sector"
        ],
        macro_tailwinds=[
            "Agentic AI workflow orchestration augmenting knowledge workers",
            "Consolidation from point solutions to unified platforms to eliminate SaaS sprawl",
            "Expansion of consumption-based and hybrid token metering"
        ],
        macro_risks=[
            "Compute and GPU inference gross margin dilution",
            "Lengthened enterprise CFO budget review cycles (90-120 days)",
            "Downmarket SMB churn pressure in elevated interest rate environments"
        ],
        financial_rules_of_thumb=[
            "Never scale outbound quota-carrying reps until individual rep quota attainment exceeds 70%.",
            "Protect gross margins above 70% by routing simple inference tasks to smaller specialized SLMs.",
            "Annual upfront prepayment contracts should be standard to finance working capital without equity dilution."
        ]
    ),

    "fintech_payments": IndustryKnowledgeCorpus(
        sector_name="Fintech, Neobanking & Payments",
        benchmark_sources=[
            "Federal Reserve Payments Study (FRPS)",
            "Bank for International Settlements (BIS) Quarterly Review",
            "FDIC Quarterly Banking Profile",
            "Visa / Mastercard Interchange Schedules"
        ],
        key_metrics={
            "Take Rate": "Card acquiring: 1.5%–2.9% + $0.30 | Cross-border: 2.5%–4.0% | ACH: 0.2%–0.8%",
            "Net Interchange Yield": "45–80 bps after sponsor bank and card network fees",
            "Chargeback Ratio": "Must remain under 0.90% (Visa/Mastercard monitoring threshold)",
            "Customer Acquisition Cost (CAC)": "Consumer B2C: $40–$120 | B2B SMB: $450–$1,200",
            "Loan Loss Reserve (CECL)": "1.5% to 3.5% of gross loan book depending on asset quality",
            "Cost of Capital (Warehouse Lines)": "SOFR + 250 to 550 bps"
        },
        operating_benchmarks={
            "fraud_losses_pct_of_volume": "Target < 0.08% of Gross Payment Volume (GPV)",
            "sponsor_bank_rev_share": "15% - 30% of net fee pool",
            "kyc_pass_rate_automated": "Target > 92% first-pass pass rate"
        },
        regulatory_standards=[
            "PCI-DSS v4.0 Payment Card Industry Data Security Standard",
            "Bank Secrecy Act (BSA) & Anti-Money Laundering (AML) / OFAC Sanctions",
            "Consumer Financial Protection Bureau (CFPB) Dodd-Frank Section 1033",
            "FinCEN MSB Registration & State Money Transmitter Licenses (MTLs)"
        ],
        macro_tailwinds=[
            "Real-time settlement rails (FedNow, RTP) reducing settlement float from T+2 to seconds",
            "Embedded finance: vertical SaaS integrating payments, card issuance, and working capital loans",
            "Open Banking APIs enabling programmatic account verification and underwriting"
        ],
        macro_risks=[
            "Regulatory enforcement actions targeting sponsor banks (BaaS consent orders)",
            "Synthetic identity fraud and AI-generated deepfake KYC spoofing",
            "Interchange cap pressures and regulatory capping of late fees"
        ],
        financial_rules_of_thumb=[
            "Lending fintechs are evaluated on credit performance through full economic cycles, not initial loan volume.",
            "Payments revenue without software integration carries low enterprise value multiples (1x-3x revenue vs 6x-12x for vertical SaaS).",
            "Always maintain redundant sponsor bank partnerships to eliminate single-point bank failure risks."
        ]
    ),

    "healthcare_lifesciences": IndustryKnowledgeCorpus(
        sector_name="Healthcare, Telehealth & Life Sciences",
        benchmark_sources=[
            "Centers for Medicare & Medicaid Services (CMS) National Health Expenditure Data",
            "Kaiser Family Foundation (KFF) Employer Health Benefits Survey",
            "American Hospital Association (AHA) Hospital Statistics",
            "Rock Health Digital Health Funding Reports"
        ],
        key_metrics={
            "Clinician / Provider Utilization": "Target 82%–88% scheduled hours",
            "Gross Margin per Consultation": "Telehealth: 45%–60% | Specialized Asynchronous: 65%–75%",
            "Reimbursement Collection Rate": "Target >92% of allowable contracted rate",
            "Patient 12-Month Retention": "Chronic Care: 70%–85% | Episodic Care: 25%–35%",
            "CAC to LTV (Direct-to-Consumer)": "Target > 3.0x with payback under 8 months",
            "Payer Contract Life Cycle": "9 to 18 months from credentialing to full fee schedule execution"
        },
        operating_benchmarks={
            "denial_rate_on_first_pass": "Target < 5% claims denial rate",
            "days_in_ar_accounts_receivable": "Target < 35 days",
            "average_malpractice_insurance_burden": "1.5% - 3.0% of provider gross compensation"
        },
        regulatory_standards=[
            "Health Insurance Portability and Accountability Act (HIPAA) & HITECH",
            "FDA 21 CFR Part 820 Quality System Regulation & SaMD Guidance",
            "CMS Clinical Laboratory Improvement Amendments (CLIA)",
            "Corporate Practice of Medicine (CPOM) Doctrine & MSO/PC Structures"
        ],
        macro_tailwinds=[
            "Shift toward Value-Based Care (VBC) and shared risk ACO models",
            "Ambient AI clinical documentation reducing 2 hours of daily EHR administrative burden",
            "Decentralized clinical trials and remote patient monitoring (RPM)"
        ],
        macro_risks=[
            "State-by-state medical licensing restrictions across state lines",
            "Medicare Physician Fee Schedule (PFS) annual reimbursement rate reductions",
            "High patient churn in direct-to-consumer health subscription services"
        ],
        financial_rules_of_thumb=[
            "In B2B healthcare, pilot programs that lack pre-negotiated commercial conversion triggers are wasted runway.",
            "Align direct ROI to either bed capacity expansion, provider burnout reduction, or measurable reduction in 30-day readmissions.",
            "MSO-PC (Management Services Organization / Professional Corporation) structures are non-negotiable for non-physician owners."
        ]
    ),

    "ecommerce_retail": IndustryKnowledgeCorpus(
        sector_name="E-Commerce, Direct-to-Consumer & Retail",
        benchmark_sources=[
            "U.S. Census Bureau Quarterly E-Commerce Reports",
            "National Retail Federation (NRF) State of Retail",
            "Shopify Merchant Pulse Benchmarks",
            "eMarketer Global Digital Commerce Index"
        ],
        key_metrics={
            "Average Order Value (AOV)": "Apparel: $65–$95 | Home Goods: $140–$250 | Beauty: $45–$70",
            "Return on Ad Spend (ROAS)": "First-order target: 1.8x–2.4x | Blended Lifetime: 3.5x–5.0x",
            "Cart Abandonment Rate": "Industry average: 69.8% (Mobile: 74.2% | Desktop: 62.5%)",
            "Repeat Purchase Rate (90 Days)": "Top decile: >35% | Median: 22% | Bottom quartile: <14%",
            "Inventory Turnover Ratio": "Target 4.5x to 8.0x per year",
            "Gross Margin After Fulfillment": "Must exceed 50% to absorb rising customer acquisition costs"
        },
        operating_benchmarks={
            "return_rate_ecommerce": "Apparel: 20% - 30% | Electronics: 8% - 12% | Consumables: <3%",
            "shipping_and_fulfillment_cost_pct_rev": "12% - 18% of Gross Merchandise Value",
            "customer_service_cost_per_order": "Target < $1.20 per dispatched parcel"
        },
        regulatory_standards=[
            "FTC Guidelines on Endorsements, Testimonials & Negative Option Subscriptions",
            "Consumer Product Safety Commission (CPSC) / CPSIA Standards",
            "State Sales Tax Nexus (South Dakota v. Wayfair Compliance)",
            "INFORM Consumers Act for Online Marketplaces"
        ],
        macro_tailwinds=[
            "TikTok Shop and social native checkout shortening discovery-to-purchase loops",
            "Predictive inventory placement and local micro-fulfillment centers",
            "AI-driven hyper-personalized product recommendation and bundle generation"
        ],
        macro_risks=[
            "Customer acquisition inflation due to ad signal degradation (Apple ATT / third-party cookie phase-out)",
            "Reverse logistics freight costs eroding operating profitability",
            "Cross-border tariff volatility and port congestion"
        ],
        financial_rules_of_thumb=[
            "If your contribution margin on first order is negative, customer payback must be mathematically achievable within 60 days.",
            "Never finance seasonal inventory stockpiles with high-interest merchant cash advances (MCAs).",
            "Every 100ms improvement in page checkout latency yields a 1% lift in mobile conversion rate."
        ]
    ),

    "cybersecurity_infra": IndustryKnowledgeCorpus(
        sector_name="Cybersecurity & Infrastructure",
        benchmark_sources=[
            "Gartner Magic Quadrant & Hype Cycles for Security",
            "IBM Cost of a Data Breach Report ($4.45M global average)",
            "Verizon Data Breach Investigations Report (DBIR)",
            "CISA Cybersecurity Performance Goals (CPGs)"
        ],
        key_metrics={
            "Mean Time to Detect (MTTD)": "World class: < 5 minutes | Industry median: 197 days",
            "Mean Time to Remediate (MTTR)": "World class: < 45 minutes | Industry median: 69 days",
            "Customer Logo Retention": "Top quartile: > 96% | Median: 92%",
            "Average Contract Value (ACV)": "Mid-market: $25k–$60k | Enterprise: $120k–$450k+",
            "Gross Revenue Retention (GRR)": "Top decile: > 94% (indicates mission-critical indispensability)"
        },
        operating_benchmarks={
            "cloud_infra_cost_pct_of_rev": "Target < 18% of revenue for high-scale SIEM / observability",
            "sales_cycle_length_enterprise": "6 to 12 months with mandatory Proof-of-Concept (PoC)",
            "security_clearance_headcount_premium": "15% - 25% compensation premium for cleared engineers"
        },
        regulatory_standards=[
            "NIST SP 800-53 / NIST Cybersecurity Framework (CSF 2.0)",
            "DoD Cybersecurity Maturity Model Certification (CMMC 2.0)",
            "SEC Cyber Disclosure Rules (Form 8-K within 4 business days of material breach)",
            "EU Network and Information Security Directive (NIS2)"
        ],
        macro_tailwinds=[
            "Zero Trust Network Architecture (ZTNA) replacing perimeter-based legacy VPNs",
            "Consolidation of fragmented security point tools into XDR and SASE platforms",
            "Regulatory mandates requiring board-level cybersecurity oversight and rapid disclosure"
        ],
        macro_risks=[
            "Severe alert fatigue among SOC analysts driving high operator turnover",
            "Sophisticated nation-state AI-automated polymorphic attack vectors",
            "Enterprise budget friction requiring CISOs to justify quantitative ROI"
        ],
        financial_rules_of_thumb=[
            "Enterprise security software enjoys the highest gross retention in all of technology (>93%); land-and-expand is the dominant growth lever.",
            "Proof of Concept (PoC) frameworks must have predefined success criteria signed by the customer before resource allocation.",
            "Security compliance (SOC 2, ISO 27001) is table stakes; real competitive differentiation comes from workflow automation."
        ]
    )
}

def retrieve_domain_context(query: str) -> Dict[str, Any]:
    """Retrieves empirical benchmarks and domain intelligence for any business query."""
    q_lower = query.lower()

    if any(k in q_lower for k in ["fintech", "payment", "bank", "lending", "credit", "card", "interchange"]):
        corpus = GLOBAL_BUSINESS_KNOWLEDGE["fintech_payments"]
    elif any(k in q_lower for k in ["health", "medical", "patient", "clinical", "hospital", "telehealth", "doctor"]):
        corpus = GLOBAL_BUSINESS_KNOWLEDGE["healthcare_lifesciences"]
    elif any(k in q_lower for k in ["retail", "ecommerce", "e-commerce", "dtc", "shopify", "inventory", "shipping", "cart"]):
        corpus = GLOBAL_BUSINESS_KNOWLEDGE["ecommerce_retail"]
    elif any(k in q_lower for k in ["security", "cyber", "infosec", "nist", "soc", "siem", "breach"]):
        corpus = GLOBAL_BUSINESS_KNOWLEDGE["cybersecurity_infra"]
    else:
        corpus = GLOBAL_BUSINESS_KNOWLEDGE["b2b_saas"]

    return {
        "sector": corpus.sector_name,
        "sources": corpus.benchmark_sources,
        "key_metrics": corpus.key_metrics,
        "operating_benchmarks": corpus.operating_benchmarks,
        "regulatory_standards": corpus.regulatory_standards,
        "macro_tailwinds": corpus.macro_tailwinds,
        "macro_risks": corpus.macro_risks,
        "financial_rules_of_thumb": corpus.financial_rules_of_thumb
    }
