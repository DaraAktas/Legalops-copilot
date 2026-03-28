/**
 * StaffingService — Rule-based + AI-ready staffing estimator.
 * In production: augment rules with Claude StaffingAgent explanation.
 */

import type { Contract, Matter, StaffingEstimate, ComplexityLevel, RiskLevel } from "../types";

export interface StaffingInput {
  contractType: string;
  pages?: number;
  riskScore?: number;
  riskLevel?: RiskLevel;
  complexity?: ComplexityLevel;
  hasMultiJurisdiction?: boolean;
  hasPII?: boolean;
  hasIP?: boolean;
  hasIndemnity?: boolean;
  isProcurement?: boolean;
  deadlineDaysAway?: number;
  contractValue?: number;
}

export interface StaffingResult {
  estimate: StaffingEstimate;
  narrative: string;
}

export class StaffingService {
  /**
   * Estimate team staffing requirements for a matter.
   * Rule-based engine with configurable weights.
   */
  async estimate(input: StaffingInput): Promise<StaffingResult> {
    await delay(700);

    const complexityScore = this.computeComplexityScore(input);
    const factors = this.identifyFactors(input);
    const breakdown = this.computeBreakdown(complexityScore, input);
    const totalHours = breakdown.reduce((s, b) => s + b.hours, 0);

    const estimate: StaffingEstimate = {
      totalHours,
      breakdown,
      complexityScore,
      complexityFactors: factors,
      confidence: complexityScore >= 70 ? "high" : complexityScore >= 40 ? "medium" : "low",
    };

    const narrative = this.generateNarrative(estimate, input);

    return { estimate, narrative };
  }

  /**
   * Compute a 0–100 complexity score.
   */
  computeComplexityScore(input: StaffingInput): number {
    let score = 20; // base

    // Document complexity
    if ((input.pages ?? 0) > 30) score += 15;
    else if ((input.pages ?? 0) > 15) score += 8;

    // Risk level
    if (input.riskScore !== undefined) {
      score += Math.round(input.riskScore * 0.25);
    }
    if (input.riskLevel === "high") score += 10;
    else if (input.riskLevel === "medium") score += 5;

    // Special factors
    if (input.hasMultiJurisdiction) score += 12;
    if (input.hasPII) score += 8;
    if (input.hasIP) score += 10;
    if (input.hasIndemnity) score += 8;
    if (input.isProcurement) score += 6;

    // Deadline urgency
    if ((input.deadlineDaysAway ?? 999) < 7) score += 15;
    else if ((input.deadlineDaysAway ?? 999) < 14) score += 8;

    // Contract value
    if ((input.contractValue ?? 0) > 1_000_000) score += 10;
    else if ((input.contractValue ?? 0) > 250_000) score += 5;

    return Math.min(score, 100);
  }

  private identifyFactors(input: StaffingInput): string[] {
    const factors: string[] = [];
    if ((input.pages ?? 0) > 30) factors.push(`Long document (${input.pages} pages)`);
    if (input.riskLevel === "high") factors.push("High risk score");
    if (input.hasMultiJurisdiction) factors.push("Multi-jurisdiction");
    if (input.hasPII) factors.push("PII/data processing involved");
    if (input.hasIP) factors.push("Intellectual property issues");
    if (input.hasIndemnity) factors.push("Indemnification clauses");
    if (input.isProcurement) factors.push("Procurement/vendor management");
    if ((input.deadlineDaysAway ?? 999) < 14) factors.push("Urgent deadline");
    if ((input.contractValue ?? 0) > 1_000_000) factors.push("High-value contract (>$1M)");
    return factors;
  }

  private computeBreakdown(
    complexityScore: number,
    input: StaffingInput
  ): StaffingEstimate["breakdown"] {
    const breakdown: StaffingEstimate["breakdown"] = [];

    // Partner hours: always needed; scale with complexity
    const partnerHours = complexityScore >= 70 ? 4 : complexityScore >= 40 ? 2 : 1;
    breakdown.push({
      role: "Partner",
      hours: partnerHours,
      count: 1,
      rationale: "Oversight, final review, and client communication",
    });

    // Senior Associate hours: needed for complex matters
    if (complexityScore >= 50) {
      const saHours = complexityScore >= 70 ? 8 : 5;
      breakdown.push({
        role: "Senior Associate",
        hours: saHours,
        count: 1,
        rationale: "Primary analysis, redlining, negotiation support",
      });
    }

    // Associate hours: main drafting work
    const associateHours =
      complexityScore >= 70 ? 6 : complexityScore >= 40 ? 4 : 2;
    breakdown.push({
      role: "Associate",
      hours: associateHours,
      count: complexityScore >= 80 ? 2 : 1,
      rationale: "Clause review, research, and drafting",
    });

    // Paralegal hours: document management
    const paralegalHours = complexityScore >= 50 ? 3 : 1;
    breakdown.push({
      role: "Paralegal",
      hours: paralegalHours,
      count: 1,
      rationale: "Document management, formatting, filing, and coordination",
    });

    // Knowledge specialist: for high complexity or IP issues
    if (complexityScore >= 65 || input.hasIP || input.hasMultiJurisdiction) {
      breakdown.push({
        role: "Knowledge",
        hours: 2,
        count: 1,
        rationale: "Precedent research and knowledge management",
      });
    }

    return breakdown;
  }

  private generateNarrative(estimate: StaffingEstimate, input: StaffingInput): string {
    const { complexityScore, breakdown, totalHours } = estimate;
    const level = complexityScore >= 70 ? "high" : complexityScore >= 40 ? "medium" : "low";

    const lines = [
      `This matter has been assessed as **${level} complexity** (score: ${complexityScore}/100).`,
      `Estimated total effort: **${totalHours} hours** across ${breakdown.length} roles.`,
      "",
    ];

    if (estimate.complexityFactors.length > 0) {
      lines.push(`Key complexity drivers: ${estimate.complexityFactors.join(", ")}.`);
    }

    if ((input.deadlineDaysAway ?? 999) < 14) {
      lines.push(`⚠️ Deadline is urgent — consider allocating additional capacity.`);
    }

    return lines.join("\n");
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const staffingService = new StaffingService();
