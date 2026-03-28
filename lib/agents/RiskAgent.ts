/**
 * RiskAgent — analyses contract text and returns a structured risk report.
 *
 * Mock mode: returns pre-built dummy risk items from dummy-data.ts.
 * LLM mode: sends contract text to Claude and parses JSON response.
 */

import { BaseAgent, type AgentContext, type LLMAdapter } from "./base";
import { RISK_ITEMS } from "../dummy-data";
import type { RiskItem } from "../types";

export interface RiskAgentInput {
  contractId: string;
  contractText?: string;
}

export interface RiskAgentOutput {
  items: RiskItem[];
  overallScore: number;
  overallLevel: "high" | "medium" | "low";
}

export class RiskAgent extends BaseAgent<RiskAgentInput, RiskAgentOutput> {
  readonly name = "RiskAgent";

  protected async execute(
    input: RiskAgentInput,
    ctx: AgentContext
  ): Promise<RiskAgentOutput> {
    // ── Mock path (no real LLM) ──────────────────────────────────────────────
    const items = RISK_ITEMS[input.contractId] ?? [];

    // ── LLM path (uncomment when adapter is real) ────────────────────────────
    // if (input.contractText) {
    //   const prompt = `
    //     You are a senior legal risk analyst. Analyse the following contract and return
    //     a JSON array of risk items. Each item must have:
    //     { id, clause, section, risk ("high"|"medium"|"low"), score (0-100),
    //       description, suggestion, originalText, revisedText, flags[] }
    //
    //     Contract text:
    //     ${input.contractText}
    //   `;
    //   const raw = await this.llm(prompt, ctx);
    //   items = JSON.parse(raw); // add zod validation here
    // }

    const scores = items.map((i) => i.score);
    const overallScore =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 0;

    return {
      items,
      overallScore,
      overallLevel:
        overallScore >= 70 ? "high" : overallScore >= 40 ? "medium" : "low",
    };
  }
}
