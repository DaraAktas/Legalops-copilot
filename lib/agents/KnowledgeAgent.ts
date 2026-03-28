/**
 * KnowledgeAgent — searches precedents, templates, and internal wiki.
 * In production: uses RAG over the firm's document store.
 */

import { BaseAgent, type AgentContext } from "./base";

export interface KnowledgeQuery {
  query: string;
  contractType?: string;
  jurisdiction?: string;
  maxResults?: number;
}

export interface KnowledgeResult {
  title: string;
  snippet: string;
  source: string;
  relevanceScore: number;
}

export class KnowledgeAgent extends BaseAgent<KnowledgeQuery, KnowledgeResult[]> {
  readonly name = "KnowledgeAgent";

  protected async execute(
    input: KnowledgeQuery,
    _ctx: AgentContext
  ): Promise<KnowledgeResult[]> {
    // ── Mock precedent library ────────────────────────────────────────────────
    const MOCK_PRECEDENTS: KnowledgeResult[] = [
      {
        title: "Standard NDA — Tech Sector (2024)",
        snippet: "Mutual NDA with 3-year term, standard carve-outs, and California governing law.",
        source: "internal://precedents/nda-tech-2024",
        relevanceScore: 92,
      },
      {
        title: "MSA Liability Cap Negotiation Guide",
        snippet: "Market standard: 12–24 months of fees. Data breach carve-outs are now expected.",
        source: "internal://wiki/liability-caps",
        relevanceScore: 87,
      },
      {
        title: "GDPR Data Processing Addendum Template",
        snippet: "GDPR Art. 28 compliant DPA with SCCs for international transfers.",
        source: "internal://templates/dpa-gdpr",
        relevanceScore: 85,
      },
      {
        title: "IP Ownership Clause Best Practices",
        snippet: "IP should vest on delivery of each milestone, not on full payment.",
        source: "internal://wiki/ip-ownership",
        relevanceScore: 78,
      },
    ];

    const q = input.query.toLowerCase();
    return MOCK_PRECEDENTS
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.snippet.toLowerCase().includes(q) ||
          (input.contractType && p.snippet.toLowerCase().includes(input.contractType.toLowerCase()))
      )
      .slice(0, input.maxResults ?? 5);

    // ── LLM + RAG path ───────────────────────────────────────────────────────
    // 1. Embed `input.query` with an embedding model.
    // 2. Query a vector store (Pinecone, pgvector, etc.) for top-K chunks.
    // 3. Pass chunks to LLM to synthesise a coherent answer.
    // const prompt = `
    //   Based on these precedent excerpts:
    //   ${chunks.map(c => c.text).join("\n---\n")}
    //
    //   Answer the following legal question for a ${input.contractType} contract:
    //   ${input.query}
    // `;
    // const answer = await this.llm(prompt, ctx);
    // return [{ title: "AI Answer", snippet: answer, source: "llm", relevanceScore: 100 }];
  }
}
