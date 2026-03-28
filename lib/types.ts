// ─── Primitives ───────────────────────────────────────────────────────────────

export type ContractType =
  | "NDA" | "MSA" | "SOW" | "Employment" | "SaaS" | "Lease" | "Partnership";
export type ContractStatus =
  | "draft" | "active" | "expired" | "under_review" | "executed";
export type RiskLevel = "high" | "medium" | "low";
export type ComplexityLevel = "low" | "medium" | "high";

// ─── Version history & comments ───────────────────────────────────────────────

export interface ContractVersion {
  version: number;
  label: string;               // "v1 — original", "v2 — post-review"
  content: string;
  createdAt: string;
  appliedSuggestions: string[]; // suggestion ids incorporated
}

export interface Comment {
  id: string;
  contractId: string;
  suggestionId?: string;       // undefined = general contract note
  author: string;
  text: string;
  createdAt: string;
  resolved: boolean;
}

// ─── Audit Log ────────────────────────────────────────────────────────────────

export interface AuditLogEntry {
  id: string;
  agentName: string;
  action: string;
  contractId?: string;
  matterId?: string;
  userId?: string;
  output: unknown;
  isMock: boolean;
  timestamp: string;
}

// ─── Contract ─────────────────────────────────────────────────────────────────

export interface Contract {
  id: string;
  title: string;
  type: ContractType;
  status: ContractStatus;
  counterparty: string;
  date: string;           // ISO date string
  expiryDate?: string;
  tags: string[];
  notes?: string;         // inline user notes
  value?: number;         // USD
  jurisdiction?: string;
  pages?: number;
  summary?: string;
  content?: string;       // raw text (simulated)
  versions?: ContractVersion[]; // version history
}

// ─── Risk & Review ────────────────────────────────────────────────────────────

export interface RiskItem {
  id: string;
  clause: string;
  section?: string;
  risk: RiskLevel;
  score: number;          // 0–100
  description: string;
  suggestion: string;
  originalText?: string;
  revisedText?: string;
  status: "pending" | "accepted" | "rejected" | "escalated";
  flags: string[];        // ["IP", "PII", "Indemnity", …]
}

export interface ContractSummary {
  contractId: string;
  title: string;
  overallRisk: RiskLevel;
  riskScore: number;
  keyParties: string[];
  term: string;
  value?: string;
  jurisdiction: string;
  governingLaw: string;
  keyObligations: string[];
  criticalDates: { label: string; date: string }[];
  redFlags: string[];
  brief: string;
}

export interface Suggestion {
  id: string;
  contractId: string;
  clause: string;
  type: "deletion" | "addition" | "modification";
  risk: RiskLevel;
  reason: string;
  originalText: string;
  suggestedText: string;
  status: "pending" | "applied" | "rejected";
}

// ─── Matter ───────────────────────────────────────────────────────────────────

export type MatterStatus = "open" | "in_progress" | "review" | "closed";

export interface TeamMember {
  id: string;
  name: string;
  role: "Partner" | "Senior Associate" | "Associate" | "Paralegal" | "Knowledge" | "Ops";
  email: string;
  avatar?: string;
  availability: number; // 0–100 %
  currentMatters: number;
}

export interface MatterTask {
  id: string;
  matterId: string;
  title: string;
  assignedTo?: string;   // TeamMember id
  role: string;
  estimatedHours: number;
  dueDate?: string;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high";
}

export interface StaffingEstimate {
  totalHours: number;
  breakdown: {
    role: string;
    hours: number;
    count: number;
    rationale: string;
  }[];
  complexityScore: number;
  complexityFactors: string[];
  suggestedDeadline?: string;
  confidence: "low" | "medium" | "high";
}

export interface Matter {
  id: string;
  name: string;
  type: ContractType;
  status: MatterStatus;
  deadline: string;
  complexity: ComplexityLevel;
  counterparty: string;
  value?: number;
  contractId?: string;
  assignedTeam: string[];  // TeamMember ids
  tasks: MatterTask[];
  staffingEstimate?: StaffingEstimate;
  createdAt: string;
}

// ─── Generation ───────────────────────────────────────────────────────────────

export interface GenerateParams {
  sourceContractId?: string;
  type: ContractType;
  partyA: string;
  partyB: string;
  jurisdiction: string;
  governingLaw: string;
  term: string;
  value?: string;
  confidentialityLevel: "standard" | "enhanced" | "strict";
  liabilityCapStrategy: "none" | "fixed" | "proportional";
  liabilityCapAmount?: string;
  terminationNotice: string;
  riskProfile: RiskLevel;
  additionalClauses: string[];
  notes?: string;
}

export interface GeneratedDraft {
  id: string;
  params: GenerateParams;
  content: string;
  riskSummary: { score: number; level: RiskLevel; highlights: string[] };
  createdAt: string;
}
