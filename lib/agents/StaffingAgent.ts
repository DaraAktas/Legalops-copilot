/**
 * StaffingAgent — recommends team size, roles, and effort estimates.
 * Wraps the rule-based StaffingService with the agent interface.
 * LLM layer adds a natural-language rationale.
 */

import { BaseAgent, type AgentContext } from "./base";
import {
  StaffingService,
  type StaffingInput,
  type StaffingResult,
} from "../services/StaffingService";

export class StaffingAgent extends BaseAgent<StaffingInput, StaffingResult> {
  readonly name = "StaffingAgent";
  private svc = new StaffingService();

  protected async execute(
    input: StaffingInput,
    ctx: AgentContext
  ): Promise<StaffingResult> {
    // Rule-based estimate (always runs)
    const result = await this.svc.estimate(input);

    // ── Optional LLM path: enrich narrative ──────────────────────────────────
    // const prompt = `
    //   A legal matter has been assessed with the following staffing estimate:
    //   ${JSON.stringify(result.estimate, null, 2)}
    //
    //   Write a concise (3–5 sentence) explanation for the partner explaining:
    //   1. Why this complexity score was assigned.
    //   2. The recommended team composition and why.
    //   3. Any risks or caveats about the estimate.
    // `;
    // result.narrative = await this.llm(prompt, ctx);

    return result;
  }
}
