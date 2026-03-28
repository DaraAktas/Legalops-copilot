import type {
  Contract, RiskItem, Suggestion, ContractSummary,
  TeamMember, Matter, MatterTask, StaffingEstimate,
} from "./types";

// ─── Contracts ────────────────────────────────────────────────────────────────

export const CONTRACTS: Contract[] = [
  {
    id: "c1",
    title: "Acme Corp — Master Service Agreement",
    type: "MSA",
    status: "active",
    counterparty: "Acme Corp Ltd.",
    date: "2024-01-15",
    expiryDate: "2026-01-14",
    tags: ["tech", "saas", "enterprise"],
    value: 1_200_000,
    jurisdiction: "New York",
    pages: 42,
    summary: "Master Service Agreement governing the provision of cloud infrastructure services.",
    content: `MASTER SERVICE AGREEMENT\n\nThis Master Service Agreement ("Agreement") is entered into as of January 15, 2024, by and between Acme Corp Ltd. ("Client") and TechVenture Inc. ("Provider").\n\n1. SERVICES\nProvider agrees to deliver cloud infrastructure services as defined in Schedule A attached hereto.\n\n2. PAYMENT TERMS\nClient shall pay Provider within net-30 days of invoice. Late payments shall accrue interest at 1.5% per month.\n\n3. LIABILITY\nIN NO EVENT SHALL EITHER PARTY BE LIABLE FOR INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES. Provider's aggregate liability shall not exceed the fees paid in the preceding 12 months.\n\n4. CONFIDENTIALITY\nEach party agrees to maintain strict confidentiality of the other party's proprietary information for a period of 5 years.\n\n5. TERMINATION\nEither party may terminate this Agreement upon 30 days written notice. Client may terminate immediately for material breach.\n\n6. INTELLECTUAL PROPERTY\nAll work product created by Provider remains the property of Provider until full payment is received.\n\n7. GOVERNING LAW\nThis Agreement shall be governed by the laws of the State of New York.`,
  },
  {
    id: "c2",
    title: "TechCo — Non-Disclosure Agreement",
    type: "NDA",
    status: "active",
    counterparty: "TechCo Solutions",
    date: "2024-02-20",
    expiryDate: "2025-02-19",
    tags: ["confidential", "startup"],
    jurisdiction: "California",
    pages: 8,
    summary: "Mutual NDA for technology partnership discussions.",
    content: `MUTUAL NON-DISCLOSURE AGREEMENT\n\nThis Mutual Non-Disclosure Agreement ("Agreement") is entered into as of February 20, 2024.\n\n1. CONFIDENTIAL INFORMATION\nFor purposes of this Agreement, "Confidential Information" means any information disclosed by either party that is designated as confidential or that reasonably should be understood to be confidential.\n\n2. OBLIGATIONS\nEach party agrees to: (a) hold Confidential Information in strict confidence; (b) not disclose to third parties without prior written consent; (c) use only for purposes of evaluating a potential business relationship.\n\n3. TERM\nThis Agreement shall remain in effect for 2 years from the date of execution.\n\n4. EXCLUSIONS\nConfidential Information does not include information that: (a) is or becomes publicly known; (b) was already known prior to disclosure; (c) is independently developed.\n\n5. GOVERNING LAW\nThis Agreement shall be governed by California law.`,
  },
  {
    id: "c3",
    title: "Global Logistics — Statement of Work #7",
    type: "SOW",
    status: "under_review",
    counterparty: "Global Logistics GmbH",
    date: "2024-03-10",
    tags: ["logistics", "procurement", "eu"],
    value: 450_000,
    jurisdiction: "Germany",
    pages: 18,
    summary: "SOW for custom ERP integration project across 3 EU warehouses.",
    content: `STATEMENT OF WORK #7\n\nThis Statement of Work ("SOW") is incorporated into and subject to the Master Services Agreement between the parties.\n\n1. PROJECT SCOPE\nDevelop and implement custom ERP integration across 3 EU warehouse locations in Frankfurt, Warsaw, and Bucharest.\n\n2. DELIVERABLES\n- Phase 1: Requirements analysis and architecture design (4 weeks)\n- Phase 2: Development and testing (12 weeks)\n- Phase 3: Deployment and training (4 weeks)\n\n3. FEES\nTotal project fee: €450,000. Payment schedule: 30% on signing, 40% on Phase 2 completion, 30% on final delivery.\n\n4. ACCEPTANCE CRITERIA\nClient must accept or reject deliverables within 10 business days of submission.\n\n5. CHANGE MANAGEMENT\nAny changes to scope require written approval and may affect timeline and fees.\n\n6. PENALTIES\nProvider shall pay liquidated damages of 0.5% of project value per week of delay beyond agreed milestones.`,
  },
  {
    id: "c4",
    title: "Jane Smith — Senior Associate Employment",
    type: "Employment",
    status: "executed",
    counterparty: "Jane Smith",
    date: "2023-11-01",
    tags: ["hr", "legal-team"],
    jurisdiction: "New York",
    pages: 12,
    summary: "Employment agreement for Senior Associate position.",
  },
  {
    id: "c5",
    title: "DataSafe Inc. — SaaS Subscription Agreement",
    type: "SaaS",
    status: "draft",
    counterparty: "DataSafe Inc.",
    date: "2024-04-01",
    tags: ["saas", "data", "pii", "security"],
    value: 84_000,
    jurisdiction: "Delaware",
    pages: 28,
    summary: "Annual SaaS subscription agreement with data processing addendum.",
    content: `SAAS SUBSCRIPTION AGREEMENT\n\nThis SaaS Subscription Agreement ("Agreement") is entered into between DataSafe Inc. ("Vendor") and the subscribing entity ("Customer").\n\n1. SUBSCRIPTION\nVendor grants Customer a non-exclusive, non-transferable license to access the Service for the Subscription Term.\n\n2. DATA PROCESSING\nVendor processes Customer Data solely to provide the Service. Customer retains all rights to Customer Data.\n\n3. SECURITY\nVendor maintains SOC 2 Type II certification and implements industry-standard security measures including encryption at rest and in transit.\n\n4. UPTIME\nVendor guarantees 99.5% uptime, excluding scheduled maintenance windows.\n\n5. FEES\nAnnual subscription fee: $84,000. Fees are non-refundable and automatically renew unless cancelled 60 days prior.\n\n6. INDEMNIFICATION\nEach party shall indemnify the other against third-party claims arising from their own breach of this Agreement.\n\n7. LIMITATION OF LIABILITY\nVendor's total liability shall not exceed 12 months of fees paid. No limitation applies to gross negligence or wilful misconduct.`,
  },
];

// ─── Risk Items ───────────────────────────────────────────────────────────────

export const RISK_ITEMS: Record<string, RiskItem[]> = {
  c1: [
    {
      id: "r1-1", clause: "Liability Cap", section: "§3", risk: "high", score: 85,
      description: "Liability capped at 12 months of fees — may be insufficient for data breaches or major service failures.",
      suggestion: "Negotiate a higher cap (e.g. 24 months) or carve out data breach liability.",
      originalText: "Provider's aggregate liability shall not exceed the fees paid in the preceding 12 months.",
      revisedText: "Provider's aggregate liability shall not exceed the fees paid in the preceding 24 months, except for data breaches or gross negligence where liability shall be unlimited.",
      status: "pending",
      flags: ["Indemnity", "Data"],
    },
    {
      id: "r1-2", clause: "IP Ownership", section: "§6", risk: "high", score: 78,
      description: "Work product remains Provider's property until full payment — this creates IP risk.",
      suggestion: "Negotiate IP assignment upon delivery or milestone completion, not full payment.",
      originalText: "All work product created by Provider remains the property of Provider until full payment is received.",
      revisedText: "All work product created by Provider shall be assigned to Client upon delivery of each milestone, regardless of payment timing.",
      status: "pending",
      flags: ["IP"],
    },
    {
      id: "r1-3", clause: "Termination Notice", section: "§5", risk: "medium", score: 55,
      description: "30-day termination notice may be too short for enterprise service transitions.",
      suggestion: "Extend to 90 days with a wind-down assistance obligation.",
      originalText: "Either party may terminate this Agreement upon 30 days written notice.",
      revisedText: "Either party may terminate this Agreement upon 90 days written notice, during which Provider shall provide reasonable transition assistance.",
      status: "pending",
      flags: [],
    },
    {
      id: "r1-4", clause: "Late Payment Interest", section: "§2", risk: "medium", score: 48,
      description: "1.5% monthly interest (18% annually) may exceed statutory limits in some jurisdictions.",
      suggestion: "Reduce to 1% per month or align with local legal maximums.",
      originalText: "Late payments shall accrue interest at 1.5% per month.",
      revisedText: "Late payments shall accrue interest at the lesser of 1% per month or the maximum rate permitted by applicable law.",
      status: "pending",
      flags: [],
    },
    {
      id: "r1-5", clause: "Confidentiality Term", section: "§4", risk: "low", score: 22,
      description: "5-year confidentiality term is standard; consider extending for trade secrets.",
      suggestion: "Add carve-out for trade secrets (indefinite protection).",
      originalText: "for a period of 5 years.",
      revisedText: "for a period of 5 years, except that obligations with respect to trade secrets shall survive indefinitely.",
      status: "pending",
      flags: ["PII"],
    },
  ],
  c2: [
    {
      id: "r2-1", clause: "Scope of Confidential Information", section: "§1", risk: "medium", score: 62,
      description: "Definition broad enough but lacks explicit exclusion for publicly available AI-generated content.",
      suggestion: "Add explicit carve-out for AI outputs based on public information.",
      originalText: "any information disclosed by either party that is designated as confidential",
      revisedText: "any non-public information disclosed by either party that is designated as confidential, excluding AI-generated outputs derived solely from public information.",
      status: "pending",
      flags: [],
    },
    {
      id: "r2-2", clause: "Term", section: "§3", risk: "low", score: 30,
      description: "2-year NDA term is short for long-term partnership discussions.",
      suggestion: "Extend to 3 years or add automatic renewal provision.",
      originalText: "This Agreement shall remain in effect for 2 years",
      revisedText: "This Agreement shall remain in effect for 3 years, automatically renewing for 1-year terms unless terminated.",
      status: "pending",
      flags: [],
    },
  ],
  c3: [
    {
      id: "r3-1", clause: "Liquidated Damages", section: "§6", risk: "high", score: 88,
      description: "0.5% per week penalty with no cap creates uncapped liability exposure.",
      suggestion: "Add a maximum cap of 10% of total contract value on liquidated damages.",
      originalText: "Provider shall pay liquidated damages of 0.5% of project value per week of delay",
      revisedText: "Provider shall pay liquidated damages of 0.5% of project value per week of delay, up to a maximum of 10% of the total project value.",
      status: "pending",
      flags: ["Indemnity"],
    },
    {
      id: "r3-2", clause: "Acceptance Window", section: "§4", risk: "medium", score: 58,
      description: "10-day acceptance window is tight for complex technical deliverables.",
      suggestion: "Extend to 15 business days with an option to request 1 extension.",
      originalText: "Client must accept or reject deliverables within 10 business days",
      revisedText: "Client must accept or reject deliverables within 15 business days, with one optional 10-day extension upon written request.",
      status: "pending",
      flags: [],
    },
    {
      id: "r3-3", clause: "Payment: 30% on signing", section: "§3", risk: "low", score: 25,
      description: "30% upfront payment is standard for this type of project.",
      suggestion: "No change needed; this is market standard.",
      originalText: "30% on signing",
      revisedText: "30% on signing",
      status: "accepted",
      flags: [],
    },
  ],
  c5: [
    {
      id: "r5-1", clause: "Auto-Renewal", section: "§5", risk: "high", score: 80,
      description: "60-day cancellation window is insufficient for annual contracts above $50k.",
      suggestion: "Negotiate to 90 days or add an explicit opt-out reminder obligation from Vendor.",
      originalText: "automatically renew unless cancelled 60 days prior.",
      revisedText: "automatically renew unless cancelled 90 days prior. Vendor shall provide written reminder 120 days before renewal.",
      status: "pending",
      flags: [],
    },
    {
      id: "r5-2", clause: "Non-Refundable Fees", section: "§5", risk: "high", score: 75,
      description: "Fully non-refundable fees with no service credit or SLA remedy is aggressive.",
      suggestion: "Add service credits for SLA breaches and pro-rata refund on material breach.",
      originalText: "Fees are non-refundable",
      revisedText: "Fees are non-refundable except: (a) service credits apply for SLA breaches as set out in Schedule B; (b) pro-rata refund applies upon Vendor's material breach.",
      status: "pending",
      flags: [],
    },
    {
      id: "r5-3", clause: "Data Processing", section: "§2", risk: "medium", score: 55,
      description: "No explicit GDPR DPA or CCPA addendum referenced.",
      suggestion: "Add reference to Data Processing Addendum as Schedule C.",
      originalText: "Vendor processes Customer Data solely to provide the Service.",
      revisedText: "Vendor processes Customer Data solely to provide the Service, in accordance with the Data Processing Addendum attached as Schedule C.",
      status: "pending",
      flags: ["PII", "Data"],
    },
    {
      id: "r5-4", clause: "Indemnification", section: "§6", risk: "low", score: 28,
      description: "Mutual indemnification is balanced and standard.",
      suggestion: "Consider adding IP indemnification from Vendor specifically.",
      originalText: "Each party shall indemnify the other against third-party claims arising from their own breach",
      revisedText: "Each party shall indemnify the other against third-party claims arising from their own breach. Additionally, Vendor shall indemnify Customer against claims that the Service infringes third-party IP rights.",
      status: "pending",
      flags: ["IP", "Indemnity"],
    },
  ],
};

// ─── Summaries ────────────────────────────────────────────────────────────────

export const SUMMARIES: Record<string, ContractSummary> = {
  c1: {
    contractId: "c1",
    title: "Acme Corp — Master Service Agreement",
    overallRisk: "high",
    riskScore: 72,
    keyParties: ["TechVenture Inc. (Provider)", "Acme Corp Ltd. (Client)"],
    term: "2 years (Jan 2024 – Jan 2026)",
    value: "$1,200,000",
    jurisdiction: "New York, USA",
    governingLaw: "New York State Law",
    keyObligations: [
      "Provider delivers cloud infrastructure services per Schedule A",
      "Client pays net-30; 1.5% monthly late fee",
      "Both parties maintain 5-year confidentiality",
      "30-day written notice required for termination",
    ],
    criticalDates: [
      { label: "Agreement Date", date: "Jan 15, 2024" },
      { label: "Expiry Date", date: "Jan 14, 2026" },
      { label: "Annual Review", date: "Jan 15, 2025" },
    ],
    redFlags: [
      "Liability capped at 12 months of fees — inadequate for enterprise risk",
      "IP ownership vests only on full payment — execution risk",
    ],
    brief: "High-value MSA with Acme Corp covering cloud infrastructure services. Overall risk is HIGH due to inadequate liability cap and unfavorable IP ownership terms. Recommend renegotiating §3 (liability) and §6 (IP) before execution.",
  },
  c5: {
    contractId: "c5",
    title: "DataSafe Inc. — SaaS Subscription Agreement",
    overallRisk: "high",
    riskScore: 68,
    keyParties: ["DataSafe Inc. (Vendor)", "Our Company (Customer)"],
    term: "Annual auto-renewing",
    value: "$84,000/year",
    jurisdiction: "Delaware, USA",
    governingLaw: "Delaware State Law",
    keyObligations: [
      "Vendor provides SaaS service with 99.5% uptime SLA",
      "Customer pays $84,000 annually (non-refundable)",
      "Vendor maintains SOC 2 Type II certification",
      "60-day cancellation window before auto-renewal",
    ],
    criticalDates: [
      { label: "Start Date", date: "Apr 1, 2024" },
      { label: "Cancellation Deadline", date: "Feb 1, 2025" },
      { label: "Renewal Date", date: "Apr 1, 2025" },
    ],
    redFlags: [
      "Auto-renewal with only 60-day cancellation window",
      "Fully non-refundable fees with no SLA credits defined",
      "Missing GDPR/CCPA Data Processing Addendum",
    ],
    brief: "Annual SaaS subscription with DataSafe Inc. handling sensitive data. Overall risk is HIGH due to aggressive auto-renewal terms, non-refundable fees, and missing DPA. Do not execute until §5 (fees/renewal) and §2 (data) are addressed.",
  },
};

// ─── Suggestions ─────────────────────────────────────────────────────────────

export const SUGGESTIONS: Record<string, import("./types").Suggestion[]> = {
  c1: [
    {
      id: "s1-1", contractId: "c1", clause: "§3 Liability Cap",
      type: "modification", risk: "high",
      reason: "Current cap of 12 months is well below market standard for enterprise SaaS (24 months). Increases Client's exposure to uncapped losses.",
      originalText: "Provider's aggregate liability shall not exceed the fees paid in the preceding 12 months.",
      suggestedText: "Provider's aggregate liability shall not exceed the fees paid in the preceding 24 months, except for (i) data breaches, (ii) gross negligence, or (iii) wilful misconduct, where liability shall be uncapped.",
      status: "pending",
    },
    {
      id: "s1-2", contractId: "c1", clause: "§6 IP Ownership",
      type: "modification", risk: "high",
      reason: "Conditioning IP assignment on full payment creates business risk. Client may use incomplete deliverables without full IP rights.",
      originalText: "All work product created by Provider remains the property of Provider until full payment is received.",
      suggestedText: "Work product shall be assigned to Client upon delivery of each milestone. Provider retains a security interest in the work product until payment of the corresponding milestone fee.",
      status: "pending",
    },
    {
      id: "s1-3", contractId: "c1", clause: "§5 Termination Notice",
      type: "modification", risk: "medium",
      reason: "30-day notice is inadequate for enterprise service migrations. Industry standard is 90 days with transition assistance.",
      originalText: "Either party may terminate this Agreement upon 30 days written notice.",
      suggestedText: "Either party may terminate this Agreement upon 90 days written notice. During the notice period, Provider shall provide commercially reasonable transition assistance at no additional charge.",
      status: "pending",
    },
  ],
  c5: [
    {
      id: "s5-1", contractId: "c5", clause: "§5 Auto-Renewal",
      type: "modification", risk: "high",
      reason: "60-day window is insufficient for procurement approval. Standard for contracts >$50k is 90 days minimum.",
      originalText: "automatically renew unless cancelled 60 days prior.",
      suggestedText: "automatically renew unless cancelled 90 days prior. Vendor shall provide Customer with written notice of upcoming renewal no later than 120 days before the renewal date.",
      status: "pending",
    },
    {
      id: "s5-2", contractId: "c5", clause: "§2 Data Processing",
      type: "addition", risk: "medium",
      reason: "No DPA referenced. Required by GDPR Article 28 and CCPA. Must be included before execution.",
      originalText: "Vendor processes Customer Data solely to provide the Service.",
      suggestedText: "Vendor processes Customer Data solely to provide the Service, in accordance with the Data Processing Addendum ('DPA') attached hereto as Schedule C. In the event of any conflict between this Agreement and the DPA, the DPA shall prevail.",
      status: "pending",
    },
  ],
};

// ─── Team Members ─────────────────────────────────────────────────────────────

export const TEAM_MEMBERS: TeamMember[] = [
  { id: "t1", name: "Sarah Chen", role: "Partner", email: "s.chen@firm.com", availability: 40, currentMatters: 8 },
  { id: "t2", name: "Marcus Webb", role: "Senior Associate", email: "m.webb@firm.com", availability: 65, currentMatters: 5 },
  { id: "t3", name: "Ayesha Patel", role: "Associate", email: "a.patel@firm.com", availability: 80, currentMatters: 3 },
  { id: "t4", name: "Tom Reinholt", role: "Associate", email: "t.reinholt@firm.com", availability: 70, currentMatters: 4 },
  { id: "t5", name: "Lisa Park", role: "Paralegal", email: "l.park@firm.com", availability: 90, currentMatters: 2 },
  { id: "t6", name: "David Osei", role: "Knowledge", email: "d.osei@firm.com", availability: 85, currentMatters: 1 },
  { id: "t7", name: "Nina Torres", role: "Ops", email: "n.torres@firm.com", availability: 95, currentMatters: 1 },
];

// ─── Matters ──────────────────────────────────────────────────────────────────

export const MATTERS: Matter[] = [
  {
    id: "m1",
    name: "Acme Corp MSA — Renegotiation",
    type: "MSA",
    status: "in_progress",
    deadline: "2024-05-15",
    complexity: "high",
    counterparty: "Acme Corp Ltd.",
    value: 1_200_000,
    contractId: "c1",
    assignedTeam: ["t1", "t2", "t5"],
    createdAt: "2024-04-01",
    staffingEstimate: {
      totalHours: 18,
      breakdown: [
        { role: "Partner", hours: 4, count: 1, rationale: "Final review, negotiation strategy, client calls" },
        { role: "Senior Associate", hours: 10, count: 1, rationale: "Primary redlining, risk analysis, drafting revisions" },
        { role: "Paralegal", hours: 4, count: 1, rationale: "Document management, formatting, filing" },
      ],
      complexityScore: 78,
      complexityFactors: ["High contract value ($1.2M)", "Multiple high-risk clauses", "IP & indemnity issues", "Multi-year term"],
      confidence: "high",
    },
    tasks: [
      { id: "mt1-1", matterId: "m1", title: "Initial risk assessment review", assignedTo: "t2", role: "Senior Associate", estimatedHours: 2, dueDate: "2024-04-05", status: "done", priority: "high" },
      { id: "mt1-2", matterId: "m1", title: "Prepare redline on §3 (Liability)", assignedTo: "t2", role: "Senior Associate", estimatedHours: 3, dueDate: "2024-04-08", status: "done", priority: "high" },
      { id: "mt1-3", matterId: "m1", title: "Prepare redline on §6 (IP Ownership)", assignedTo: "t2", role: "Senior Associate", estimatedHours: 2, dueDate: "2024-04-08", status: "in_progress", priority: "high" },
      { id: "mt1-4", matterId: "m1", title: "Partner review of redlines", assignedTo: "t1", role: "Partner", estimatedHours: 2, dueDate: "2024-04-10", status: "todo", priority: "high" },
      { id: "mt1-5", matterId: "m1", title: "Client strategy call preparation", assignedTo: "t1", role: "Partner", estimatedHours: 1, dueDate: "2024-04-12", status: "todo", priority: "medium" },
      { id: "mt1-6", matterId: "m1", title: "Document version management", assignedTo: "t5", role: "Paralegal", estimatedHours: 2, dueDate: "2024-04-15", status: "todo", priority: "low" },
    ],
  },
  {
    id: "m2",
    name: "DataSafe SaaS — DPA Negotiation",
    type: "SaaS",
    status: "open",
    deadline: "2024-04-30",
    complexity: "medium",
    counterparty: "DataSafe Inc.",
    value: 84_000,
    contractId: "c5",
    assignedTeam: ["t3"],
    createdAt: "2024-04-02",
    staffingEstimate: {
      totalHours: 9,
      breakdown: [
        { role: "Associate", hours: 6, count: 1, rationale: "GDPR/CCPA DPA review, renewal clause negotiation" },
        { role: "Partner", hours: 2, count: 1, rationale: "Final sign-off on data processing terms" },
        { role: "Paralegal", hours: 1, count: 1, rationale: "Filing and document coordination" },
      ],
      complexityScore: 54,
      complexityFactors: ["PII/data processing involved", "Regulatory requirements (GDPR/CCPA)", "Auto-renewal risk"],
      confidence: "medium",
    },
    tasks: [
      { id: "mt2-1", matterId: "m2", title: "Review §5 auto-renewal clause", assignedTo: "t3", role: "Associate", estimatedHours: 1, dueDate: "2024-04-05", status: "in_progress", priority: "high" },
      { id: "mt2-2", matterId: "m2", title: "Draft GDPR DPA addendum", assignedTo: "t3", role: "Associate", estimatedHours: 3, dueDate: "2024-04-10", status: "todo", priority: "high" },
      { id: "mt2-3", matterId: "m2", title: "CCPA compliance check", assignedTo: "t3", role: "Associate", estimatedHours: 2, dueDate: "2024-04-12", status: "todo", priority: "medium" },
      { id: "mt2-4", matterId: "m2", title: "Partner sign-off", assignedTo: "t1", role: "Partner", estimatedHours: 2, dueDate: "2024-04-25", status: "todo", priority: "high" },
    ],
  },
  {
    id: "m3",
    name: "Global Logistics SOW #7 — Risk Review",
    type: "SOW",
    status: "review",
    deadline: "2024-04-20",
    complexity: "high",
    counterparty: "Global Logistics GmbH",
    value: 450_000,
    contractId: "c3",
    assignedTeam: ["t2", "t4", "t5"],
    createdAt: "2024-03-15",
    staffingEstimate: {
      totalHours: 12,
      breakdown: [
        { role: "Senior Associate", hours: 5, count: 1, rationale: "Liquidated damages analysis, EU law review" },
        { role: "Associate", hours: 4, count: 1, rationale: "Milestone/acceptance clause review" },
        { role: "Paralegal", hours: 3, count: 1, rationale: "Document comparison, filing" },
      ],
      complexityScore: 68,
      complexityFactors: ["Multi-jurisdiction (EU)", "Uncapped liquidated damages", "Complex milestone structure", "German law governing"],
      confidence: "medium",
    },
    tasks: [
      { id: "mt3-1", matterId: "m3", title: "Analyze liquidated damages clause", assignedTo: "t2", role: "Senior Associate", estimatedHours: 2, dueDate: "2024-03-20", status: "done", priority: "high" },
      { id: "mt3-2", matterId: "m3", title: "EU cross-border enforceability check", assignedTo: "t4", role: "Associate", estimatedHours: 2, dueDate: "2024-03-22", status: "done", priority: "high" },
      { id: "mt3-3", matterId: "m3", title: "Acceptance criteria revision", assignedTo: "t4", role: "Associate", estimatedHours: 2, dueDate: "2024-03-25", status: "in_progress", priority: "medium" },
      { id: "mt3-4", matterId: "m3", title: "Final review and client report", assignedTo: "t2", role: "Senior Associate", estimatedHours: 3, dueDate: "2024-04-15", status: "todo", priority: "high" },
    ],
  },
];

// ─── Helper lookups ───────────────────────────────────────────────────────────

export function getContract(id: string): Contract | undefined {
  return CONTRACTS.find((c) => c.id === id);
}

export function getMatter(id: string): Matter | undefined {
  return MATTERS.find((m) => m.id === id);
}

export function getTeamMember(id: string): TeamMember | undefined {
  return TEAM_MEMBERS.find((t) => t.id === id);
}
