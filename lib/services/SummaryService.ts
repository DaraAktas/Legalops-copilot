/**
 * SummaryService — Mock service for contract summarization.
 * In production: replace `summarize()` with Claude API call.
 */

import { SUMMARIES, CONTRACTS } from "../dummy-data";
import type { Contract, ContractSummary, RiskLevel } from "../types";

export interface SummaryOptions {
  includeRedFlags?: boolean;
  language?: "en" | "tr";
}

export class SummaryService {
  /**
   * Generate (or retrieve cached) summary for a contract.
   * TODO: Replace with actual AI call to Claude /summarize agent.
   */
  async summarize(
    contractId: string,
    _opts: SummaryOptions = {}
  ): Promise<ContractSummary> {
    // Simulate async AI latency
    await delay(600);

    // Return pre-built dummy summary if available
    if (SUMMARIES[contractId]) {
      return SUMMARIES[contractId];
    }

    // Fallback: generate minimal summary from contract metadata
    const contract = CONTRACTS.find((c) => c.id === contractId);
    if (!contract) throw new Error(`Contract ${contractId} not found`);

    return buildFallbackSummary(contract);
  }

  /**
   * Generate a one-paragraph executive brief.
   */
  async generateBrief(contractId: string): Promise<string> {
    await delay(300);
    const summary = await this.summarize(contractId);
    return summary.brief;
  }

  /**
   * Estimate overall risk level based on risk items.
   */
  estimateRiskLevel(riskScore: number): RiskLevel {
    if (riskScore >= 70) return "high";
    if (riskScore >= 40) return "medium";
    return "low";
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildFallbackSummary(contract: Contract): ContractSummary {
  return {
    contractId: contract.id,
    title: contract.title,
    overallRisk: "medium",
    riskScore: 50,
    keyParties: [contract.counterparty, "Our Company"],
    term: contract.expiryDate
      ? `${contract.date} – ${contract.expiryDate}`
      : contract.date,
    value: contract.value ? `$${contract.value.toLocaleString()}` : undefined,
    jurisdiction: contract.jurisdiction ?? "Not specified",
    governingLaw: `${contract.jurisdiction ?? "Not specified"} law`,
    keyObligations: [
      "Obligations as per executed agreement",
      "Payment terms as specified",
      "Confidentiality maintained by both parties",
    ],
    criticalDates: [
      { label: "Agreement Date", date: contract.date },
      ...(contract.expiryDate
        ? [{ label: "Expiry Date", date: contract.expiryDate }]
        : []),
    ],
    redFlags: [],
    brief: `${contract.type} agreement with ${contract.counterparty}. ${contract.summary ?? ""}`,
  };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const summaryService = new SummaryService();
