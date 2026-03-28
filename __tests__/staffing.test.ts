/**
 * Unit tests for StaffingService.computeComplexityScore
 *
 * Run:  npx jest --testPathPattern=staffing
 */

import { StaffingService, type StaffingInput } from "../lib/services/StaffingService";

const svc = new StaffingService();

describe("StaffingService.computeComplexityScore", () => {
  // ── baseline ────────────────────────────────────────────────────────────────

  it("returns base score of 20 for minimal input", () => {
    const score = svc.computeComplexityScore({ contractType: "NDA" });
    expect(score).toBe(20);
  });

  // ── document length ─────────────────────────────────────────────────────────

  it("adds 8 points for pages > 15", () => {
    const score = svc.computeComplexityScore({ contractType: "NDA", pages: 20 });
    expect(score).toBe(28);
  });

  it("adds 15 points for pages > 30", () => {
    const score = svc.computeComplexityScore({ contractType: "MSA", pages: 42 });
    expect(score).toBe(35);
  });

  it("does not add page points for 15 pages exactly (boundary)", () => {
    const score = svc.computeComplexityScore({ contractType: "NDA", pages: 15 });
    expect(score).toBe(20); // 15 is not > 15
  });

  // ── risk score contribution ──────────────────────────────────────────────────

  it("adds riskScore * 0.25 (rounded)", () => {
    const score = svc.computeComplexityScore({ contractType: "MSA", riskScore: 80 });
    expect(score).toBe(20 + Math.round(80 * 0.25)); // 20 + 20 = 40
  });

  it("adds 10 points for riskLevel=high", () => {
    const score = svc.computeComplexityScore({ contractType: "MSA", riskLevel: "high" });
    expect(score).toBe(30);
  });

  it("adds 5 points for riskLevel=medium", () => {
    const score = svc.computeComplexityScore({ contractType: "SOW", riskLevel: "medium" });
    expect(score).toBe(25);
  });

  it("adds nothing for riskLevel=low", () => {
    const score = svc.computeComplexityScore({ contractType: "NDA", riskLevel: "low" });
    expect(score).toBe(20);
  });

  // ── special flags ────────────────────────────────────────────────────────────

  it("adds 12 for multi-jurisdiction", () => {
    const score = svc.computeComplexityScore({ contractType: "SOW", hasMultiJurisdiction: true });
    expect(score).toBe(32);
  });

  it("adds 10 for hasIP", () => {
    const score = svc.computeComplexityScore({ contractType: "MSA", hasIP: true });
    expect(score).toBe(30);
  });

  it("adds 8 for hasPII", () => {
    const score = svc.computeComplexityScore({ contractType: "SaaS", hasPII: true });
    expect(score).toBe(28);
  });

  it("adds 8 for hasIndemnity", () => {
    const score = svc.computeComplexityScore({ contractType: "MSA", hasIndemnity: true });
    expect(score).toBe(28);
  });

  it("adds 6 for isProcurement", () => {
    const score = svc.computeComplexityScore({ contractType: "SOW", isProcurement: true });
    expect(score).toBe(26);
  });

  // ── deadline urgency ─────────────────────────────────────────────────────────

  it("adds 15 points when deadline < 7 days away", () => {
    const score = svc.computeComplexityScore({ contractType: "NDA", deadlineDaysAway: 3 });
    expect(score).toBe(35);
  });

  it("adds 8 points when deadline < 14 days away", () => {
    const score = svc.computeComplexityScore({ contractType: "NDA", deadlineDaysAway: 10 });
    expect(score).toBe(28);
  });

  it("adds nothing when deadline is comfortably far away", () => {
    const score = svc.computeComplexityScore({ contractType: "NDA", deadlineDaysAway: 60 });
    expect(score).toBe(20);
  });

  // ── contract value ───────────────────────────────────────────────────────────

  it("adds 10 for contract value > $1M", () => {
    const score = svc.computeComplexityScore({ contractType: "MSA", contractValue: 1_200_000 });
    expect(score).toBe(30);
  });

  it("adds 5 for contract value > $250k", () => {
    const score = svc.computeComplexityScore({ contractType: "SOW", contractValue: 450_000 });
    expect(score).toBe(25);
  });

  it("adds nothing for low-value contract", () => {
    const score = svc.computeComplexityScore({ contractType: "NDA", contractValue: 10_000 });
    expect(score).toBe(20);
  });

  // ── cap ──────────────────────────────────────────────────────────────────────

  it("caps score at 100 for an extreme input", () => {
    const input: StaffingInput = {
      contractType: "MSA",
      pages: 80,
      riskScore: 100,
      riskLevel: "high",
      hasMultiJurisdiction: true,
      hasIP: true,
      hasPII: true,
      hasIndemnity: true,
      isProcurement: true,
      deadlineDaysAway: 2,
      contractValue: 5_000_000,
    };
    const score = svc.computeComplexityScore(input);
    expect(score).toBe(100);
    expect(score).toBeLessThanOrEqual(100);
  });

  // ── compound realistic case ──────────────────────────────────────────────────

  it("matches expected score for Acme MSA profile", () => {
    // 20 base + 15 (pages 42) + 20 (riskScore 80 * 0.25) + 10 (high risk) +
    // 10 (IP) + 8 (Indemnity) + 10 (value $1.2M) = 93, capped at 100
    const input: StaffingInput = {
      contractType: "MSA",
      pages: 42,
      riskScore: 80,
      riskLevel: "high",
      hasIP: true,
      hasIndemnity: true,
      contractValue: 1_200_000,
    };
    const score = svc.computeComplexityScore(input);
    expect(score).toBe(Math.min(93, 100));
  });
});

// ─── Breakdown shape tests ────────────────────────────────────────────────────

describe("StaffingService breakdown", () => {
  it("always includes Partner in breakdown", async () => {
    const { estimate } = await new StaffingService().estimate({ contractType: "NDA" });
    const roles = estimate.breakdown.map((b) => b.role);
    expect(roles).toContain("Partner");
  });

  it("includes Senior Associate only when complexity >= 50", async () => {
    const lowInput: StaffingInput = { contractType: "NDA" }; // score ~20
    const { estimate: lowEst } = await new StaffingService().estimate(lowInput);
    expect(lowEst.breakdown.map((b) => b.role)).not.toContain("Senior Associate");

    const highInput: StaffingInput = {
      contractType: "MSA",
      riskScore: 80,
      riskLevel: "high",
      hasIP: true,
    }; // score ~70+
    const { estimate: highEst } = await new StaffingService().estimate(highInput);
    expect(highEst.breakdown.map((b) => b.role)).toContain("Senior Associate");
  });

  it("includes Knowledge specialist for high complexity or IP", async () => {
    const input: StaffingInput = { contractType: "MSA", hasIP: true };
    const { estimate } = await new StaffingService().estimate(input);
    expect(estimate.breakdown.map((b) => b.role)).toContain("Knowledge");
  });

  it("totalHours equals sum of breakdown hours", async () => {
    const input: StaffingInput = {
      contractType: "SOW",
      riskLevel: "high",
      hasMultiJurisdiction: true,
      contractValue: 450_000,
    };
    const { estimate } = await new StaffingService().estimate(input);
    const sum = estimate.breakdown.reduce((s, b) => s + b.hours, 0);
    expect(estimate.totalHours).toBe(sum);
  });

  it("confidence is 'high' when complexityScore >= 70", async () => {
    const input: StaffingInput = {
      contractType: "MSA",
      pages: 42,
      riskScore: 85,
      riskLevel: "high",
      contractValue: 1_200_000,
    };
    const { estimate } = await new StaffingService().estimate(input);
    expect(estimate.complexityScore).toBeGreaterThanOrEqual(70);
    expect(estimate.confidence).toBe("high");
  });
});
