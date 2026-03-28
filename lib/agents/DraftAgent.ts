/**
 * DraftAgent — generates a contract draft from structured parameters.
 */

import { BaseAgent, type AgentContext } from "./base";
import type { GenerateParams, GeneratedDraft, RiskLevel } from "../types";

export class DraftAgent extends BaseAgent<GenerateParams, GeneratedDraft> {
  readonly name = "DraftAgent";

  protected async execute(
    params: GenerateParams,
    _ctx: AgentContext
  ): Promise<GeneratedDraft> {
    // ── Mock path ────────────────────────────────────────────────────────────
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

    // ── LLM path ─────────────────────────────────────────────────────────────
    // const prompt = `
    //   Draft a ${params.type} agreement between "${params.partyA}" (Party A) and
    //   "${params.partyB}" (Party B) with the following parameters:
    //   - Jurisdiction: ${params.jurisdiction}
    //   - Governing Law: ${params.governingLaw}
    //   - Term: ${params.term}
    //   - Value: ${params.value ?? "not specified"}
    //   - Confidentiality: ${params.confidentialityLevel}
    //   - Liability cap: ${params.liabilityCapStrategy} ${params.liabilityCapAmount ?? ""}
    //   - Termination notice: ${params.terminationNotice}
    //   - Risk profile: ${params.riskProfile}
    //   - Additional clauses: ${params.additionalClauses.join(", ")}
    //   ${params.notes ? "Special instructions: " + params.notes : ""}
    //
    //   Return the full contract text in plain text (not JSON).
    // `;
    // const content = await this.llm(prompt, ctx);
    // return { id: `draft-${Date.now()}`, params, content, riskSummary: {...}, createdAt: ... };
  }
}

// ─── Template helpers (mock) ─────────────────────────────────────────────────

function buildDraftContent(p: GenerateParams): string {
  const date = new Date().toLocaleDateString("en-GB", {
    year: "numeric", month: "long", day: "numeric",
  });
  const source = p.sourceContractId
    ? `\n[Generated from existing contract: ${p.sourceContractId}]\n`
    : "";

  return `${p.type.toUpperCase()} AGREEMENT${source}

This ${p.type} Agreement ("Agreement") is entered into as of ${date}, by and between:
  "${p.partyA}" ("Party A"), and
  "${p.partyB}" ("Party B")

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. TERM
This Agreement commences on the date above and continues for ${p.term}.

2. PAYMENT TERMS
${p.value ? `Total consideration: ${p.value}. ` : ""}Payment within 30 days of invoice.

3. CONFIDENTIALITY
${p.confidentialityLevel === "strict"
  ? "All information is strictly confidential with enhanced protection."
  : p.confidentialityLevel === "enhanced"
  ? "Confidential information is protected for 7 years."
  : "Standard 5-year confidentiality obligations apply."}

4. LIMITATION OF LIABILITY
${buildLiabilityClause(p)}

5. TERMINATION
Either party may terminate upon ${p.terminationNotice} written notice.

${p.additionalClauses.length > 0 ? buildAdditionalClauses(p.additionalClauses, 6) : ""}

${p.additionalClauses.length > 0 ? p.additionalClauses.length + 6 : 6}. GOVERNING LAW
This Agreement is governed by the laws of ${p.governingLaw}.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[AI DRAFT — REQUIRES LEGAL REVIEW BEFORE EXECUTION]`;
}

function buildLiabilityClause(p: GenerateParams): string {
  switch (p.liabilityCapStrategy) {
    case "none":
      return "NEITHER PARTY SHALL BE LIABLE FOR INDIRECT OR CONSEQUENTIAL DAMAGES.";
    case "fixed":
      return `Total liability is capped at ${p.liabilityCapAmount ?? "fees paid in the preceding 12 months"}.`;
    case "proportional":
      return "Total liability shall not exceed fees paid in the preceding 12 months.";
    default:
      return "Liability as agreed in Schedule B.";
  }
}

function buildAdditionalClauses(clauses: string[], startIndex: number): string {
  return clauses
    .map((c, i) => `${startIndex + i}. ${c.toUpperCase()}\n[${c} — to be drafted by counsel]\n`)
    .join("\n");
}

function estimateRiskScore(p: GenerateParams): number {
  let score = 30;
  if (p.riskProfile === "low") score -= 10;
  if (p.riskProfile === "high") score += 20;
  if (p.liabilityCapStrategy === "none") score += 25;
  if (p.confidentialityLevel === "strict") score += 5;
  if (p.additionalClauses.includes("Indemnification")) score += 15;
  return Math.max(10, Math.min(90, score));
}

function buildRiskHighlights(p: GenerateParams): string[] {
  const h: string[] = [];
  if (p.liabilityCapStrategy === "none") h.push("No liability cap — unlimited exposure");
  if (p.riskProfile === "high") h.push("High-risk profile — review all clauses carefully");
  if (p.additionalClauses.includes("Indemnification")) h.push("Indemnification clause included");
  if (!p.value) h.push("No contract value specified");
  return h;
}
