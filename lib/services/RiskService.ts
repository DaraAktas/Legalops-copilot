/**
 * RiskService — Mock service for contract risk scoring.
 * In production: replace with Claude multi-agent risk pipeline.
 */

import { RISK_ITEMS, SUGGESTIONS } from "../dummy-data";
import type { RiskItem, Suggestion, RiskLevel, Contract } from "../types";

export interface RiskReport {
  contractId: string;
  overallScore: number;
  overallLevel: RiskLevel;
  items: RiskItem[];
  itemsByLevel: Record<RiskLevel, RiskItem[]>;
  flaggedClauses: string[];
  hasPIIExposure: boolean;
  hasIPIssues: boolean;
  hasIndemnityIssues: boolean;
}

export class RiskService {
  /**
   * Analyze contract and return full risk report.
   * TODO: Replace with Claude RiskAgent pipeline.
   */
  async analyze(contractId: string): Promise<RiskReport> {
    await delay(800);

    const items = RISK_ITEMS[contractId] ?? generateDefaultRiskItems(contractId);
    return buildReport(contractId, items);
  }

  /**
   * Score a single clause text.
   * Returns a 0–100 risk score.
   * TODO: Replace with Claude scoring API.
   */
  async scoreClause(clauseText: string): Promise<{ score: number; level: RiskLevel; reason: string }> {
    await delay(300);

    // Simple heuristic scoring for demo
    const text = clauseText.toLowerCase();
    let score = 20;

    const highSignals = ["unlimited liability", "indemnify", "no liability cap", "intellectual property", "auto-renew"];
    const medSignals = ["confidential", "termination", "penalty", "liquidated damages", "warrant"];

    for (const s of highSignals) if (text.includes(s)) score += 20;
    for (const s of medSignals) if (text.includes(s)) score += 10;

    score = Math.min(score, 100);

    return {
      score,
      level: score >= 70 ? "high" : score >= 40 ? "medium" : "low",
      reason: `Clause scored ${score}/100 based on risk signal analysis.`,
    };
  }

  /**
   * Get suggestions for a contract.
   */
  async getSuggestions(contractId: string): Promise<Suggestion[]> {
    await delay(400);
    return SUGGESTIONS[contractId] ?? [];
  }

  /**
   * Apply a suggestion (mark as accepted).
   */
  applysuggestion(suggestion: Suggestion): Suggestion {
    return { ...suggestion, status: "applied" };
  }

  /**
   * What-if analysis: how does modifying a clause change risk?
   */
  async whatIfAnalysis(
    original: string,
    revised: string
  ): Promise<{ riskDelta: number; assessment: string }> {
    await delay(500);
    const origScore = (await this.scoreClause(original)).score;
    const newScore = (await this.scoreClause(revised)).score;
    const delta = origScore - newScore;

    return {
      riskDelta: delta,
      assessment:
        delta > 0
          ? `Revision reduces risk by ${delta} points. Recommended.`
          : delta < 0
          ? `Revision increases risk by ${Math.abs(delta)} points. Review carefully.`
          : "Revision has neutral risk impact.",
    };
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildReport(contractId: string, items: RiskItem[]): RiskReport {
  const pending = items.filter((i) => i.status !== "accepted");
  const overallScore =
    pending.length > 0
      ? Math.round(pending.reduce((sum, i) => sum + i.score, 0) / pending.length)
      : 10;

  const itemsByLevel: Record<RiskLevel, RiskItem[]> = {
    high: items.filter((i) => i.risk === "high"),
    medium: items.filter((i) => i.risk === "medium"),
    low: items.filter((i) => i.risk === "low"),
  };

  const allFlags = items.flatMap((i) => i.flags);

  return {
    contractId,
    overallScore,
    overallLevel: overallScore >= 70 ? "high" : overallScore >= 40 ? "medium" : "low",
    items,
    itemsByLevel,
    flaggedClauses: [...new Set(items.map((i) => i.clause))],
    hasPIIExposure: allFlags.includes("PII"),
    hasIPIssues: allFlags.includes("IP"),
    hasIndemnityIssues: allFlags.includes("Indemnity"),
  };
}

function generateDefaultRiskItems(contractId: string): RiskItem[] {
  return [
    {
      id: `${contractId}-default-1`,
      clause: "General Terms",
      risk: "low",
      score: 25,
      description: "No specific high-risk clauses identified in automated scan.",
      suggestion: "Manual review recommended for jurisdiction-specific compliance.",
      status: "pending",
      flags: [],
    },
  ];
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const riskService = new RiskService();
