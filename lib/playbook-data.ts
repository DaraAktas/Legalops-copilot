/**
 * Firm Playbook — standard negotiation positions per clause type.
 *
 * In production: loaded from a CMS / knowledge management system,
 * editable by the General Counsel and senior partners.
 *
 * Traffic-light logic:
 *   GREEN  = within acceptable range
 *   AMBER  = below standard but negotiable
 *   RED    = below fallback / walk-away territory
 */

export type PlaybookStatus = "green" | "amber" | "red" | "unknown";

export interface PlaybookPosition {
  id: string;
  clauseType: string;           // Matches RiskItem.clause / Suggestion.clause loosely
  keywords: string[];           // Strings to match against clause names
  firmStandard: string;         // What we always aim for
  acceptable: string;           // What we can live with
  fallback: string;             // Bottom line — below this, escalate to partner
  walkAway: string;             // Deal-breaker territory
  rationale: string;            // Why this position matters
  practiceArea: string;         // "Commercial", "Finance", "Employment", etc.
}

export const PLAYBOOK: PlaybookPosition[] = [
  {
    id: "pb-liability-cap",
    clauseType: "Liability Cap",
    keywords: ["liability", "cap", "aggregate"],
    firmStandard: "24 months' fees, unlimited for data breaches and gross negligence",
    acceptable: "18 months' fees, with data breach/fraud carve-out",
    fallback: "12 months' fees — only if data breach remains uncapped",
    walkAway: "< 6 months' fees or fully capped data breach liability",
    rationale:
      "Inadequate liability caps expose the client to uncapped losses in breach or failure scenarios. Market standard for enterprise SaaS is 24 months.",
    practiceArea: "Commercial",
  },
  {
    id: "pb-ip-ownership",
    clauseType: "IP Ownership",
    keywords: ["intellectual property", "ip", "work product", "ownership"],
    firmStandard: "IP assigns to client on delivery, not on full payment",
    acceptable: "IP assigns on milestone delivery; security interest until payment",
    fallback: "IP assigns within 30 days of full payment with escrow option",
    walkAway: "IP remains with provider indefinitely regardless of payment",
    rationale:
      "Clients must control deliverables. Payment-gated IP creates risk of injunctive relief and business disruption if disputes arise.",
    practiceArea: "Commercial / IP",
  },
  {
    id: "pb-termination",
    clauseType: "Termination Notice",
    keywords: ["termination", "notice", "terminate"],
    firmStandard: "90 days with transition assistance obligation",
    acceptable: "60 days with 30-day transition support",
    fallback: "45 days — only for low-criticality services",
    walkAway: "< 30 days with no transition support",
    rationale:
      "Enterprise service migrations require adequate runway. 30-day notice is insufficient to source and onboard alternative providers.",
    practiceArea: "Commercial",
  },
  {
    id: "pb-auto-renewal",
    clauseType: "Auto-Renewal",
    keywords: ["auto-renewal", "renewal", "automatic", "cancel", "cancellation"],
    firmStandard: "90-day cancellation window; vendor must send 120-day reminder",
    acceptable: "90-day window without mandatory reminder",
    fallback: "60-day window only if contract value < £50k",
    walkAway: "< 30-day cancellation window for any contract value",
    rationale:
      "Short cancellation windows trap clients in unwanted renewals. Procurement approval cycles typically require 90 days for contracts > £50k.",
    practiceArea: "Commercial",
  },
  {
    id: "pb-confidentiality",
    clauseType: "Confidentiality",
    keywords: ["confidentiality", "confidential", "nda", "non-disclosure"],
    firmStandard: "5-year term; indefinite for trade secrets",
    acceptable: "3-year term with trade secrets carve-out",
    fallback: "2 years with specific trade secret identification",
    walkAway: "< 1 year or no trade secret protection",
    rationale:
      "Confidentiality periods should outlast typical project value horizons. Trade secrets require indefinite protection as a baseline.",
    practiceArea: "Commercial",
  },
  {
    id: "pb-indemnification",
    clauseType: "Indemnification",
    keywords: ["indemnif", "indemnity", "indemnification", "hold harmless"],
    firmStandard: "Mutual with IP infringement indemnity from vendor; capped at contract value",
    acceptable: "Mutual indemnity with standard exclusions (gross negligence, wilful misconduct)",
    fallback: "One-sided indemnity only if there is a meaningful liability cap as counterbalance",
    walkAway: "Unlimited one-sided indemnity with no reciprocal obligations",
    rationale:
      "One-sided indemnity clauses can create disproportionate exposure. Mutual obligations with reasonable caps are market standard.",
    practiceArea: "Commercial / Litigation",
  },
  {
    id: "pb-governing-law",
    clauseType: "Governing Law",
    keywords: ["governing law", "jurisdiction", "dispute", "arbitration"],
    firmStandard: "English law and courts for UK-headquartered clients",
    acceptable: "New York / Delaware law for US counterparties with English courts",
    fallback: "ICC arbitration (London seat) if courts are unacceptable",
    walkAway: "Offshore jurisdiction with no reciprocal enforcement treaty",
    rationale:
      "Choice of law directly impacts enforcement. English courts are predictable, commercially experienced, and enforceable in most jurisdictions.",
    practiceArea: "Commercial / Litigation",
  },
  {
    id: "pb-liquidated-damages",
    clauseType: "Liquidated Damages",
    keywords: ["liquidated damages", "penalty", "ld", "delay damages"],
    firmStandard: "Capped at 10% of total contract value; stops accruing at 15%",
    acceptable: "Capped at 15% of contract value",
    fallback: "Capped at 20% with mutual trigger rights and audit obligations",
    walkAway: "Uncapped liquidated damages",
    rationale:
      "Uncapped LDs create potentially unlimited liability exposure. Courts may treat uncapped LDs as penalties, creating enforceability risk.",
    practiceArea: "Commercial / Construction",
  },
  {
    id: "pb-data-processing",
    clauseType: "Data Processing",
    keywords: ["data processing", "dpa", "gdpr", "ccpa", "personal data", "pii"],
    firmStandard: "Full DPA as Schedule; sub-processor restrictions; 72h breach notification",
    acceptable: "DPA by reference with right to audit and 48h breach notification",
    fallback: "Standard SCCs if no DPA achievable, with UK Addendum",
    walkAway: "No DPA, no breach notification obligations, unrestricted sub-processing",
    rationale:
      "GDPR Article 28 mandates a DPA for all data processors. Missing DPA = regulatory breach by the client, not the vendor.",
    practiceArea: "Data Protection",
  },
];

// ─── Matching logic ───────────────────────────────────────────────────────────

/**
 * Find the best-matching playbook position for a clause name.
 * Returns undefined if no match found.
 */
export function findPlaybookPosition(
  clauseOrSuggestion: string
): PlaybookPosition | undefined {
  const lower = clauseOrSuggestion.toLowerCase();
  return PLAYBOOK.find((pb) =>
    pb.keywords.some((kw) => lower.includes(kw.toLowerCase()))
  );
}

/**
 * Given the original contract text for a clause, assess whether it
 * meets the firm's standard, is acceptable, or is in walk-away territory.
 *
 * This is a heuristic signal — for demo purposes it uses keyword matching.
 * In production: replace with an LLM call to Claude for nuanced assessment.
 */
export function assessPlaybookStatus(
  playbookId: string,
  originalText: string,
  revisedText?: string
): PlaybookStatus {
  // If the revision was applied, optimistically mark as green
  if (revisedText && revisedText !== originalText) return "green";

  const lower = originalText.toLowerCase();

  switch (playbookId) {
    case "pb-liability-cap":
      if (lower.includes("24 month") || lower.includes("unlimited")) return "green";
      if (lower.includes("18 month")) return "amber";
      if (lower.includes("12 month")) return "amber";
      return "red";

    case "pb-ip-ownership":
      if (lower.includes("on delivery") || lower.includes("upon delivery")) return "green";
      if (lower.includes("milestone")) return "amber";
      if (lower.includes("full payment") || lower.includes("upon payment")) return "red";
      return "amber";

    case "pb-termination":
      if (lower.includes("90 day") || lower.includes("90-day")) return "green";
      if (lower.includes("60 day") || lower.includes("60-day")) return "amber";
      if (lower.includes("30 day") || lower.includes("30-day")) return "red";
      return "amber";

    case "pb-auto-renewal":
      if (lower.includes("90 day") || lower.includes("120 day")) return "green";
      if (lower.includes("60 day")) return "amber";
      if (lower.includes("30 day")) return "red";
      return "amber";

    case "pb-data-processing":
      if (lower.includes("schedule") && lower.includes("dpa")) return "green";
      if (lower.includes("dpa") || lower.includes("data processing addendum")) return "amber";
      return "red";

    case "pb-liquidated-damages":
      if (lower.includes("cap") && (lower.includes("10%") || lower.includes("15%"))) return "green";
      if (lower.includes("20%")) return "amber";
      if (!lower.includes("cap") && !lower.includes("maximum")) return "red";
      return "amber";

    default:
      return "unknown";
  }
}
