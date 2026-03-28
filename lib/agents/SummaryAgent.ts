/**
 * SummaryAgent — produces a one-page executive brief from contract text.
 */

import { BaseAgent, type AgentContext } from "./base";
import { SUMMARIES } from "../dummy-data";
import type { ContractSummary } from "../types";

export interface SummaryAgentInput {
  contractId: string;
  contractText?: string;
}

export class SummaryAgent extends BaseAgent<SummaryAgentInput, ContractSummary | null> {
  readonly name = "SummaryAgent";

  protected async execute(
    input: SummaryAgentInput,
    _ctx: AgentContext
  ): Promise<ContractSummary | null> {
    // ── Mock path ────────────────────────────────────────────────────────────
    return SUMMARIES[input.contractId] ?? null;

    // ── LLM path ─────────────────────────────────────────────────────────────
    // const prompt = `
    //   You are a senior associate at Slaughter and May. Summarise the following
    //   contract into a structured JSON object with these fields:
    //   { contractId, title, overallRisk, riskScore, keyParties[], term, value,
    //     jurisdiction, governingLaw, keyObligations[], criticalDates[], redFlags[], brief }
    //
    //   Contract:
    //   ${input.contractText}
    // `;
    // const raw = await this.llm(prompt, ctx);
    // return JSON.parse(raw);
  }
}
