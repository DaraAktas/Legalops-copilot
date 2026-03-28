# LegalOps Copilot — MVP

**Multi-Agent Legal Operations Platform** — Slaughter and May Innovation Competition entry.

Built with Next.js 14, TypeScript, Tailwind CSS, and a pluggable AI agent layer ready to connect to Claude.

---

## Quick Start

```bash
cd legalops-mvp
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → you land on the onboarding screen.

---

## What It Does

| Screen | Purpose |
|--------|---------|
| **Onboarding** | First-time setup and role selection |
| **Contract Library** | Search, filter, tag, annotate, and version-track contracts |
| **Upload / Paste** | Ingest a new contract for review |
| **Action Chooser** | Route to Review, Draft, or Matter management |
| **Review Dashboard** | Summary · Risk heatmap · Suggestions with diff view · Redline · Audit log · Comments · Create task |
| **Generate Wizard** | 5-step wizard to draft a new contract from scratch |
| **Matters** | List with stats (total / active / urgent) and status filters |
| **Matter Detail** | Overview · Team assignment · Tasks · Staffing estimate with auto-generate |

---

## Project Structure

```
app/
  page.tsx                    # Onboarding
  library/page.tsx            # Contract library: search, filter, tags, notes, versions
  upload/page.tsx             # Upload / paste contract text
  action/[contractId]/        # Action chooser: Review / Generate / Open Matter
  review/[contractId]/        # Review dashboard (5 tabs + comments + audit log)
  generate/page.tsx           # Draft generation wizard
  matters/page.tsx            # Matter list with stats
  matter/[matterId]/          # Matter detail: overview, team, tasks, staffing
  api/                        # API routes (contracts, matters, risk, summary, staffing)

lib/
  types.ts                    # All TypeScript interfaces
  dummy-data.ts               # 5 sample contracts + risk items + summaries + team + matters
  audit-log.ts                # AuditLogStore singleton (observer pattern)
  agents/
    base.ts                   # LLMAdapter interface, MockAdapter, ClaudeAdapter skeleton, BaseAgent
    RiskAgent.ts              # Risk analysis (mock -> replace with Claude)
    SummaryAgent.ts           # Contract summarisation (mock -> replace with Claude)
    DraftAgent.ts             # Contract generation (mock -> replace with Claude)
    StaffingAgent.ts          # Staffing estimation wrapper
    KnowledgeAgent.ts         # Precedent lookup (mock -> replace with RAG)
    OrchestratorAgent.ts      # Coordinates full pipeline: Summary->Risk->Knowledge->Staffing
    index.ts                  # Barrel exports
  services/
    StaffingService.ts        # Rule-based complexity scorer (0-100)
    RiskService.ts            # Risk data fetcher
    SummaryService.ts         # Summary data fetcher
    DraftService.ts           # Draft template builder
  hooks/                      # React hooks (useAuditLog, etc.)

components/
  layout/                     # Sidebar + AppLayout
  ui/
    index.tsx                 # Badge, Button, Card, ProgressBar, TabList, StatusBadge, SectionHeader
    ErrorBoundary.tsx         # React class component with graceful fallback
    Skeleton.tsx              # ReviewSkeleton + CardSkeleton (animate-pulse)
    DiffView.tsx              # LCS word-level diff: InlineDiff, SideBySideDiff
    CommentThread.tsx         # Per-suggestion collapsible comments with resolve

__tests__/
  staffing.test.ts            # 26 unit tests: StaffingService.computeComplexityScore + breakdown
  agents.test.ts              # 27 unit tests: MockAdapter, RiskAgent, SummaryAgent, Orchestrator, AuditLog
```

---

## Demo Contracts

| ID  | Title                               | Type       | Risk   |
|-----|-------------------------------------|------------|--------|
| c1  | Acme Corp — Master Service Agreement | MSA        | High   |
| c2  | TechCo — Non-Disclosure Agreement   | NDA        | Medium |
| c3  | Global Logistics — SOW #7           | SOW        | High   |
| c4  | Jane Smith — Senior Associate Employment | Employment | —   |
| c5  | DataSafe Inc. — SaaS Subscription   | SaaS       | High   |

---

## Agent Architecture

Every agent extends `BaseAgent<TInput, TOutput>` (in `lib/agents/base.ts`):

```
             +-----------------------------+
             |     OrchestratorAgent       |
             | Summary -> Risk -> Knowledge|
             |       -> Staffing           |
             +-------------+---------------+
                           | AgentContext
             +-------------v---------------+
             | BaseAgent<TInput, TOutput>  |
             | run(input, ctx) -> Result   |
             +-------------+---------------+
                           |
             +-------------v---------------+
             |       LLMAdapter            |
             | MockAdapter (default)       |
             | ClaudeAdapter (plug in key) |
             +-----------------------------+
```

`AgentContext.history` accumulates all conversation turns, so downstream agents can see earlier reasoning — enabling true multi-turn chaining.

---

## Connecting Real AI (Claude API)

### 1. Set your API key

```bash
cp .env.example .env.local
# Add to .env.local:
# ANTHROPIC_API_KEY=sk-ant-api03-...
```

### 2. Implement ClaudeAdapter

In `lib/agents/base.ts`, the `ClaudeAdapter` skeleton is ready. Uncomment the Anthropic SDK call:

```typescript
import Anthropic from "@anthropic-ai/sdk";

async complete(prompt: string, history: LLMMessage[] = []): Promise<string> {
  const client = new Anthropic({ apiKey: this.apiKey });
  const response = await client.messages.create({
    model: "claude-opus-4-5-20251101",
    max_tokens: 4096,
    system: "You are a senior legal analyst at a top-tier UK law firm.",
    messages: [...history, { role: "user", content: prompt }],
  });
  return response.content[0].type === "text" ? response.content[0].text : "";
}
```

### 3. Wire it in OrchestratorAgent

```typescript
// lib/agents/OrchestratorAgent.ts
export const orchestrator = new OrchestratorAgent(
  process.env.ANTHROPIC_API_KEY
    ? new ClaudeAdapter(process.env.ANTHROPIC_API_KEY)
    : new MockAdapter()
);
```

### 4. Replace mock logic per-agent

Each agent's `execute()` method has commented-out LLM paths. Example for `RiskAgent.ts`:

```typescript
const prompt = `
  Analyse this contract for legal risk. Return a JSON array of RiskItem objects.
  Contract text: ${input.contractText}
`;
const raw = await this.llm(prompt, ctx);
items = JSON.parse(raw); // add Zod validation for production
```

---

## Staffing Engine

`StaffingService.computeComplexityScore()` uses a rules-based 0-100 scorer:

| Factor | Points |
|--------|--------|
| Pages > 30 | +15 |
| Pages > 15 | +8 |
| Risk score (×0.25) | variable |
| Risk level high/medium | +10 / +5 |
| Multi-jurisdiction | +12 |
| IP clauses | +10 |
| PII / data processing | +8 |
| Indemnification | +8 |
| Procurement | +6 |
| Deadline < 7 days | +15 |
| Deadline < 14 days | +8 |
| Contract value > $1M | +10 |
| Contract value > $250k | +5 |

Score determines hours per role and confidence rating (high/medium/low).

---

## Running Tests

```bash
npm test                              # all 53 tests
npx jest __tests__/staffing.test.ts   # staffing scoring (26 tests)
npx jest __tests__/agents.test.ts     # agent + audit log (27 tests)
npx jest --coverage                   # with coverage report
```

All tests pass with zero dependencies on a running server or API key.

---

## Key Technical Highlights

- **Word-level diff** (`DiffView.tsx`) — pure TypeScript LCS algorithm, no external deps
- **Comment threads** per suggestion/risk item with resolve
- **Version history** on contracts — auto-created when suggestions are applied
- **Auto-task generation** — one task per staffing role, auto-assigned by role match
- **Staffing hour override** — inline editable before accepting recommendation
- **Audit log** — every agent action recorded with `auditLog.record()`, displayed in Review Dashboard
- **Error boundaries** — graceful React fallback for any rendering error
- **Loading skeletons** — `animate-pulse` components for async loading states

---

## Environment Variables

```bash
ANTHROPIC_API_KEY=        # Optional — enables real Claude AI
```
