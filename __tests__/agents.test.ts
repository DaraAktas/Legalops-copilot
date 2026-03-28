/**
 * Unit tests for agent layer
 *
 * Tests verify:
 * - MockAdapter returns a non-empty placeholder string
 * - RiskAgent returns correct risk items + score from dummy data
 * - SummaryAgent returns correct summaries
 * - OrchestratorAgent runs full pipeline without errors
 * - AuditLogStore records + subscribes correctly
 *
 * Run:  npx jest __tests__/agents.test.ts
 */

import { MockAdapter, type AgentContext } from "../lib/agents/base";
import { RiskAgent } from "../lib/agents/RiskAgent";
import { SummaryAgent } from "../lib/agents/SummaryAgent";
import { OrchestratorAgent } from "../lib/agents/OrchestratorAgent";
import { auditLog } from "../lib/audit-log";
import { RISK_ITEMS, SUMMARIES } from "../lib/dummy-data";

/** Shared empty AgentContext for agent unit tests */
function makeCtx(): AgentContext {
  return { history: [], meta: {} };
}

// ─── MockAdapter ──────────────────────────────────────────────────────────────

describe("MockAdapter", () => {
  const adapter = new MockAdapter();

  it("complete() returns a non-empty placeholder string", async () => {
    const result = await adapter.complete("any prompt");
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });

  it("complete() accepts an optional history array without throwing", async () => {
    const result = await adapter.complete("prompt", [
      { role: "user", content: "hello" },
    ]);
    expect(typeof result).toBe("string");
  });
});

// ─── RiskAgent ────────────────────────────────────────────────────────────────

describe("RiskAgent", () => {
  const agent = new RiskAgent(new MockAdapter());

  it("returns risk items from dummy data for c1", async () => {
    const result = await agent.run({ contractId: "c1" }, makeCtx());
    expect(result.output.items).toEqual(RISK_ITEMS["c1"]);
  });

  it("returns correct overallScore: average of item scores", async () => {
    const result = await agent.run({ contractId: "c1" }, makeCtx());
    const c1Items = RISK_ITEMS["c1"];
    const expectedScore = Math.round(
      c1Items.reduce((sum, i) => sum + i.score, 0) / c1Items.length
    );
    expect(result.output.overallScore).toBe(expectedScore);
  });

  it("overallLevel matches score thresholds (>=70 high, >=40 medium, else low)", async () => {
    const result = await agent.run({ contractId: "c1" }, makeCtx());
    const { overallScore, overallLevel } = result.output;
    if (overallScore >= 70) expect(overallLevel).toBe("high");
    else if (overallScore >= 40) expect(overallLevel).toBe("medium");
    else expect(overallLevel).toBe("low");
  });

  it("returns empty items for unknown contract", async () => {
    const result = await agent.run({ contractId: "unknown-xxx" }, makeCtx());
    expect(result.output.items).toEqual([]);
    expect(result.output.overallScore).toBe(0);
  });

  it("records durationMs as a non-negative number", async () => {
    const result = await agent.run({ contractId: "c1" }, makeCtx());
    expect(typeof result.durationMs).toBe("number");
    expect(result.durationMs).toBeGreaterThanOrEqual(0);
  });

  it("isMock=true when using MockAdapter", async () => {
    const result = await agent.run({ contractId: "c1" }, makeCtx());
    expect(result.isMock).toBe(true);
  });

  it("agentName is 'RiskAgent'", () => {
    expect(agent.name).toBe("RiskAgent");
  });
});

// ─── SummaryAgent ─────────────────────────────────────────────────────────────

describe("SummaryAgent", () => {
  const agent = new SummaryAgent(new MockAdapter());

  it("returns summary for c1", async () => {
    const result = await agent.run({ contractId: "c1" }, makeCtx());
    expect(result.output).toEqual(SUMMARIES["c1"]);
  });

  it("returns summary for c5", async () => {
    const result = await agent.run({ contractId: "c5" }, makeCtx());
    expect(result.output?.contractId).toBe("c5");
  });

  it("returns null for contract without a summary (c4)", async () => {
    const result = await agent.run({ contractId: "c4" }, makeCtx());
    expect(result.output).toBeNull();
  });

  it("has name 'SummaryAgent'", () => {
    expect(agent.name).toBe("SummaryAgent");
  });

  it("isMock=true when using MockAdapter", async () => {
    const result = await agent.run({ contractId: "c1" }, makeCtx());
    expect(result.isMock).toBe(true);
  });
});

// ─── OrchestratorAgent ────────────────────────────────────────────────────────

describe("OrchestratorAgent", () => {
  const orchestrator = new OrchestratorAgent(new MockAdapter());

  it("runs the full pipeline for c1 without throwing", async () => {
    const result = await orchestrator.runReviewPipeline({ contractId: "c1" });
    expect(result).toBeDefined();
  });

  it("pipeline output contains summary, risk, knowledge keys", async () => {
    const result = await orchestrator.runReviewPipeline({ contractId: "c1" });
    expect(result).toHaveProperty("summary");
    expect(result).toHaveProperty("risk");
    expect(result).toHaveProperty("knowledge");
  });

  it("risk output has items array", async () => {
    const result = await orchestrator.runReviewPipeline({ contractId: "c1" });
    expect(Array.isArray(result.risk.output?.items)).toBe(true);
  });

  it("risk items match dummy data for c1", async () => {
    const result = await orchestrator.runReviewPipeline({ contractId: "c1" });
    expect(result.risk.output.items).toEqual(RISK_ITEMS["c1"]);
  });

  it("staffing is undefined when no staffingInput provided", async () => {
    const result = await orchestrator.runReviewPipeline({ contractId: "c1" });
    expect(result.staffing).toBeUndefined();
  });

  it("staffing output has totalHours > 0 when staffingInput provided", async () => {
    const result = await orchestrator.runReviewPipeline({
      contractId: "c1",
      staffingInput: {
        contractType: "MSA",
        pages: 42,
        riskLevel: "high",
        contractValue: 1_200_000,
      },
    });
    expect(result.staffing).toBeDefined();
    expect(result.staffing?.output?.estimate?.totalHours).toBeGreaterThan(0);
  });

  it("handles contract without summary gracefully (c3)", async () => {
    const result = await orchestrator.runReviewPipeline({ contractId: "c3" });
    expect(result.summary.output).toBeNull();
  });
});

// ─── AuditLogStore ────────────────────────────────────────────────────────────

describe("AuditLogStore", () => {
  it("record() returns entry with generated id and timestamp", () => {
    const entry = auditLog.record({
      agentName: "TestAgent",
      action: "test_action",
      contractId: "test-c1",
      output: { foo: "bar" },
      isMock: true,
    });
    expect(entry.id).toMatch(/^audit-/);
    expect(entry.agentName).toBe("TestAgent");
    expect(entry.action).toBe("test_action");
    expect(entry.isMock).toBe(true);
    expect(typeof entry.timestamp).toBe("string");
  });

  it("getAll() returns at least the entry we just recorded", () => {
    const all = auditLog.getAll();
    expect(all.length).toBeGreaterThan(0);
  });

  it("getFor(contractId) returns only entries matching that id", () => {
    const contractId = `test-filter-${Date.now()}`;
    auditLog.record({
      agentName: "FilterTest",
      action: "noop",
      contractId,
      output: {},
      isMock: true,
    });
    const filtered = auditLog.getFor(contractId);
    expect(filtered.length).toBe(1);
    expect(filtered[0].contractId).toBe(contractId);
  });

  it("getFor() returns empty array when no entries match", () => {
    const filtered = auditLog.getFor("no-such-contract-xyz");
    expect(filtered).toEqual([]);
  });

  it("subscribe() fires with updated entries array on record()", () => {
    // subscribe receives full entries array (newest-first)
    const received: unknown[][] = [];
    const unsub = auditLog.subscribe((entries) => received.push(entries));

    auditLog.record({
      agentName: "SubTest",
      action: "subscribed_action",
      output: {},
      isMock: true,
    });

    unsub();

    expect(received.length).toBe(1);
    // entries[0] is the newest (just recorded)
    expect((received[0] as any)[0].action).toBe("subscribed_action");
  });

  it("unsubscribe() stops further notifications", () => {
    const received: unknown[] = [];
    const unsub = auditLog.subscribe((entries) => received.push(entries));
    unsub(); // immediately unsubscribe

    auditLog.record({
      agentName: "UnsubTest",
      action: "should_not_arrive",
      output: {},
      isMock: true,
    });

    expect(received.length).toBe(0);
  });
});
