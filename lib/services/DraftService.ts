/**
 * DraftService — Mock contract generation service.
 * In production: replace with Claude DraftingAgent.
 */

import type { GenerateParams, GeneratedDraft, ContractType, RiskLevel } from "../types";
import { CONTRACTS } from "../dummy-data";

export class DraftService {
  /**
   * Generate a new contract draft from scratch or from existing.
   * TODO: Replace with Claude DraftingAgent API call.
   */
  async generate(params: GenerateParams): Promise<GeneratedDraft> {
    await delay(1500);

    const content = buildDraftContent(params);
    const riskScore = estimateRiskScore(params);
    const riskLevel: RiskLevel =
      riskScore >= 70 ? "high" : riskScore >= 40 ? "medium" : "low";

    return {
      id: `draft-${Date.now()}`,
      params,
      content,
      riskSummary: {
        score: riskScore,
        level: riskLevel,
        highlights: buildRiskHighlights(params),
      },
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Get source contract for "generate from existing" flow.
   */
  getSourceContract(contractId: string) {
    return CONTRACTS.find((c) => c.id === contractId);
  }

  /**
   * Available clause options by contract type.
   */
  getAvailableClauses(type: ContractType): string[] {
    const base = [
      "Confidentiality",
      "Termination",
      "Governing Law",
      "Dispute Resolution",
      "Force Majeure",
      "Notices",
      "Amendments",
    ];

    const extras: Record<string, string[]> = {
      MSA: ["Service Levels", "Warranties", "Data Processing", "Indemnification", "Audit Rights"],
      NDA: ["Return of Materials", "Injunctive Relief", "Non-Solicitation"],
      SOW: ["Milestones", "Change Management", "Acceptance Criteria", "Liquidated Damages"],
      SaaS: ["Uptime SLA", "Data Portability", "Security Standards", "IP License"],
      Employment: ["Non-Compete", "Benefits", "Severance", "IP Assignment"],
    };

    return [...base, ...(extras[type] ?? [])];
  }
}

// ─── Template builder ─────────────────────────────────────────────────────────

function buildDraftContent(params: GenerateParams): string {
  const date = new Date().toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });

  const source = params.sourceContractId
    ? `\n[Generated from existing contract: ${params.sourceContractId}]\n`
    : "";

  return `${params.type.toUpperCase()} AGREEMENT${source}

This ${params.type} Agreement ("Agreement") is entered into as of ${date}, by and between:

  "${params.partyA}" ("Party A"), and
  "${params.partyB}" ("Party B")

(collectively, the "Parties")

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. TERM
This Agreement shall commence on the date first written above and continue for ${params.term}, unless earlier terminated in accordance with the provisions herein.

2. PAYMENT TERMS${params.value ? `\nTotal consideration: ${params.value}.` : ""}
Payment shall be made within 30 days of invoice unless otherwise agreed in writing.

3. CONFIDENTIALITY${params.confidentialityLevel === "strict" ? "\nAll information exchanged under this Agreement is strictly confidential and subject to enhanced protection measures." : params.confidentialityLevel === "enhanced" ? "\nConfidential information is subject to enhanced protection for 7 years." : "\nStandard confidentiality obligations apply for a period of 5 years."}

4. LIMITATION OF LIABILITY
${buildLiabilityClause(params)}

5. TERMINATION
Either party may terminate this Agreement upon ${params.terminationNotice} written notice to the other party.

${params.additionalClauses.length > 0 ? buildAdditionalClauses(params.additionalClauses) : ""}

6. GOVERNING LAW
This Agreement shall be governed by and construed in accordance with the laws of ${params.governingLaw}. Any disputes arising hereunder shall be subject to the exclusive jurisdiction of the courts of ${params.jurisdiction}.

7. ENTIRE AGREEMENT
This Agreement constitutes the entire agreement between the Parties with respect to the subject matter hereof and supersedes all prior agreements and understandings.

IN WITNESS WHEREOF, the Parties have executed this Agreement as of the date first written above.

_________________________________          _________________________________
${params.partyA}                           ${params.partyB}
Authorized Signatory                       Authorized Signatory
Date: ___________________                  Date: ___________________

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[AI DRAFT — REQUIRES LEGAL REVIEW BEFORE EXECUTION]
`;
}

function buildLiabilityClause(params: GenerateParams): string {
  switch (params.liabilityCapStrategy) {
    case "none":
      return "IN NO EVENT SHALL EITHER PARTY BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES.";
    case "fixed":
      return `Each Party's total cumulative liability shall not exceed ${params.liabilityCapAmount ?? "the total fees paid in the preceding 12 months"}. IN NO EVENT SHALL EITHER PARTY BE LIABLE FOR INDIRECT OR CONSEQUENTIAL DAMAGES.`;
    case "proportional":
      return "Each Party's total cumulative liability shall not exceed the total fees paid under this Agreement in the 12 months preceding the event giving rise to the claim.";
    default:
      return "Liability shall be limited as agreed by the Parties in Schedule B.";
  }
}

function buildAdditionalClauses(clauses: string[]): string {
  return clauses
    .map((c, i) => `${6 + i + 1 > 6 ? i + 6 : i + 6}. ${c.toUpperCase()}\n[${c} clause — to be drafted by counsel]\n`)
    .join("\n");
}

function estimateRiskScore(params: GenerateParams): number {
  let score = 30;
  if (params.riskProfile === "low") score -= 10;
  if (params.riskProfile === "high") score += 20;
  if (params.liabilityCapStrategy === "none") score += 25;
  if (params.confidentialityLevel === "strict") score += 5;
  if (params.additionalClauses.includes("Indemnification")) score += 15;
  return Math.max(10, Math.min(90, score));
}

function buildRiskHighlights(params: GenerateParams): string[] {
  const h: string[] = [];
  if (params.liabilityCapStrategy === "none") h.push("No liability cap — unlimited exposure");
  if (params.riskProfile === "high") h.push("High-risk profile selected — review all clauses");
  if (params.additionalClauses.includes("Indemnification")) h.push("Indemnification clause included");
  if (!params.value) h.push("No contract value specified");
  return h;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const draftService = new DraftService();
