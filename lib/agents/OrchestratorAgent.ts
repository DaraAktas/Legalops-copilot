/**
 * OrchestratorAgent — coordinates the full review pipeline.
 *
 * Pipeline:
 *   1. SummaryAgent  → executive brief
 *   2. RiskAgent     → risk items + score
 *   3. KnowledgeAgent → relevant precedents
 *   4. StaffingAgent → team recommendation (if matterId provided)
 *
 * Each step appends to `AgentContext.history` so later agents can see
 * earlier outputs — enabling a true multi-turn reasoning chain.
 */

import { MockAdapter, type AgentContext, type LLMAdapter } from "./base";
import { RiskAgent } from "./RiskAgent";
import { SummaryAgent } from "./SummaryAgent";
import { KnowledgeAgent } from "./KnowledgeAgent";
import { StaffingAgent } from "./StaffingAgent";
import { auditLog } from "../audit-log";
import type { StaffingInput } from "../services/StaffingService";

export interface ReviewPipelineInput {
  contractId: string;
  contractText?: string;
  staffingInput?: StaffingInput;
  sessionId?: string;
}

export interface ReviewPipelineOutput {
  summary: Awaited<ReturnType<SummaryAgent["run"]>>;
  risk: Awaited<ReturnType<RiskAgent["run"]>>;
  knowledge: Awaited<ReturnType<KnowledgeAgent["run"]>>;
  staffing?: Awaited<ReturnType<StaffingAgent["run"]>>;
}

export class OrchestratorAgent {
  private summaryAgent: SummaryAgent;
  private riskAgent: RiskAgent;
  private knowledgeAgent: KnowledgeAgent;
  private staffingAgent: StaffingAgent;

  constructor(adapter: LLMAdapter = new MockAdapter()) {
    this.summaryAgent = new SummaryAgent(adapter);
    this.riskAgent = new RiskAgent(adapter);
    this.knowledgeAgent = new KnowledgeAgent(adapter);
    this.staffingAgent = new StaffingAgent(adapter);
  }

  async runReviewPipeline(
    input: ReviewPipelineInput
  ): Promise<ReviewPipelineOutput> {
    const ctx: AgentContext = {
      history: [],
      meta: { contractId: input.contractId, sessionId: input.sessionId ?? "anon" },
    };

    // Step 1: Summary
    const summary = await this.summaryAgent.run(
      { contractId: input.contractId, contractText: input.contractText },
      ctx
    );
    auditLog.record({ agentName: summary.agentName, action: "summarise", contractId: input.contractId, output: summary.output, isMock: summary.isMock });

    // Step 2: Risk analysis
    const risk = await this.riskAgent.run(
      { contractId: input.contractId, contractText: input.contractText },
      ctx
    );
    auditLog.record({ agentName: risk.agentName, action: "analyse_risk", contractId: input.contractId, output: { overallScore: risk.output.overallScore, itemCount: risk.output.items.length }, isMock: risk.isMock });

    // Step 3: Knowledge lookup
    const knowledge = await this.knowledgeAgent.run(
      {
        query: `${input.contractId} risk clauses`,
        contractType: summary.output?.title,
        maxResults: 3,
      },
      ctx
    );
    auditLog.record({ agentName: knowledge.agentName, action: "knowledge_lookup", contractId: input.contractId, output: { resultCount: knowledge.output.length }, isMock: knowledge.isMock });

    // Step 4: Staffing (optional)
    let staffing: ReviewPipelineOutput["staffing"];
    if (input.staffingInput) {
      staffing = await this.staffingAgent.run(input.staffingInput, ctx);
      auditLog.record({ agentName: staffing.agentName, action: "estimate_staffing", contractId: input.contractId, output: { totalHours: staffing.output.estimate.totalHours }, isMock: staffing.isMock });
    }

    return { summary, risk, knowledge, staffing };
  }
}

/** Singleton orchestrator — swap adapter here to go live. */
export const orchestrator = new OrchestratorAgent(
  process.env.ANTHROPIC_API_KEY
    ? (() => { throw new Error("Plug in ClaudeAdapter here"); })()
    : new MockAdapter()
);
