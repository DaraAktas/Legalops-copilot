/**
 * BaseAgent — core interface every LegalOps agent must implement.
 *
 * Design goals:
 *  1. `run()` is the single entry-point for all agent work.
 *  2. `AgentContext` carries the conversation history so agents can be chained.
 *  3. `AgentResult` wraps every output in a typed envelope with metadata.
 *  4. `MockAdapter` / `LLMAdapter` lets you swap real LLM calls in without
 *     touching any agent logic — just change the adapter in one place.
 *
 * To plug in a real LLM (e.g. Claude):
 *   1. Implement `LLMAdapter` with the Anthropic SDK.
 *   2. Pass the adapter to each agent's constructor.
 *   3. In `run()`, replace `this.adapter.complete(prompt)` with your call.
 */

// ─── LLM Adapter interface ───────────────────────────────────────────────────

export interface LLMMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface LLMAdapter {
  /** Send a prompt (+ optional history) and receive a text response. */
  complete(prompt: string, history?: LLMMessage[]): Promise<string>;
}

/** No-op adapter used in tests and when no API key is provided. */
export class MockAdapter implements LLMAdapter {
  async complete(_prompt: string, _history?: LLMMessage[]): Promise<string> {
    return "[MOCK RESPONSE — plug in a real LLM adapter to enable AI]";
  }
}

/** Ready-to-use Claude adapter skeleton. Fill in the SDK call. */
export class ClaudeAdapter implements LLMAdapter {
  constructor(private apiKey: string, private model = "claude-opus-4-5-20251101") {}

  async complete(prompt: string, history: LLMMessage[] = []): Promise<string> {
    // TODO: replace with real Anthropic SDK call:
    //
    // import Anthropic from "@anthropic-ai/sdk";
    // const client = new Anthropic({ apiKey: this.apiKey });
    // const response = await client.messages.create({
    //   model: this.model,
    //   max_tokens: 4096,
    //   system: "You are a senior legal analyst at a top-tier UK law firm.",
    //   messages: [...history, { role: "user", content: prompt }],
    // });
    // return response.content[0].type === "text" ? response.content[0].text : "";
    //
    throw new Error("ClaudeAdapter: set ANTHROPIC_API_KEY and uncomment the SDK call above.");
  }
}

// ─── Agent context & result ───────────────────────────────────────────────────

export interface AgentContext {
  /** Conversation history passed between chained agents. */
  history: LLMMessage[];
  /** Arbitrary metadata (contractId, matterId, etc.) */
  meta: Record<string, unknown>;
}

export interface AgentResult<T = unknown> {
  agentName: string;
  output: T;
  /** Raw LLM text (empty for mock / non-LLM steps). */
  rawText: string;
  /** Processing time in ms. */
  durationMs: number;
  /** Whether this result came from real LLM vs mock. */
  isMock: boolean;
  timestamp: string;
}

// ─── BaseAgent ────────────────────────────────────────────────────────────────

export abstract class BaseAgent<TInput, TOutput> {
  abstract readonly name: string;

  constructor(protected adapter: LLMAdapter = new MockAdapter()) {}

  /** Primary entry-point. Wraps `execute()` with timing + error handling. */
  async run(input: TInput, ctx: AgentContext): Promise<AgentResult<TOutput>> {
    const start = Date.now();
    try {
      const output = await this.execute(input, ctx);
      return {
        agentName: this.name,
        output,
        rawText: "",
        durationMs: Date.now() - start,
        isMock: this.adapter instanceof MockAdapter,
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`[${this.name}] failed: ${msg}`);
    }
  }

  /** Subclasses implement the actual logic here. */
  protected abstract execute(input: TInput, ctx: AgentContext): Promise<TOutput>;

  /** Helper: call the LLM adapter and log the raw response. */
  protected async llm(prompt: string, ctx: AgentContext): Promise<string> {
    const text = await this.adapter.complete(prompt, ctx.history);
    ctx.history.push({ role: "user", content: prompt });
    ctx.history.push({ role: "assistant", content: text });
    return text;
  }
}
