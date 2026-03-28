"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import { Button, Card, Badge, Spinner } from "@/components/ui";
import { getContract } from "@/lib/dummy-data";
import { draftService } from "@/lib/services/DraftService";
import type { GenerateParams, GeneratedDraft, ContractType } from "@/lib/types";
import { ArrowLeft, ArrowRight, CheckCircle, FileText, Wand2, AlertTriangle } from "lucide-react";

const STEPS = ["Type", "Parties", "Terms", "Risk", "Preview"];
const CONTRACT_TYPES: ContractType[] = ["NDA", "MSA", "SOW", "SaaS", "Employment", "Lease", "Partnership"];

const DEFAULT_PARAMS: Omit<GenerateParams, "type" | "partyA" | "partyB"> = {
  jurisdiction: "New York",
  governingLaw: "New York State Law",
  term: "1 year",
  value: "",
  confidentialityLevel: "standard",
  liabilityCapStrategy: "proportional",
  liabilityCapAmount: "",
  terminationNotice: "30 days",
  riskProfile: "medium",
  additionalClauses: [],
  notes: "",
};

export default function GeneratePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sourceId = searchParams.get("sourceId");
  const sourceContract = sourceId ? getContract(sourceId) : undefined;

  const [step, setStep] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [draft, setDraft] = useState<GeneratedDraft | null>(null);

  const [params, setParams] = useState<GenerateParams>({
    sourceContractId: sourceId ?? undefined,
    type: sourceContract?.type ?? "MSA",
    partyA: "Our Company",
    partyB: sourceContract?.counterparty ?? "",
    ...DEFAULT_PARAMS,
    jurisdiction: sourceContract?.jurisdiction ?? "New York",
    governingLaw: sourceContract?.jurisdiction ? `${sourceContract.jurisdiction} Law` : "New York State Law",
  });

  const update = (key: keyof GenerateParams, value: unknown) =>
    setParams((p) => ({ ...p, [key]: value }));

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const result = await draftService.generate(params);
      setDraft(result);
      setStep(4);
    } finally {
      setGenerating(false);
    }
  };

  const canProceed = [
    true, // Step 0: type always ok
    params.partyA.trim().length > 0 && params.partyB.trim().length > 0, // Step 1
    params.term.trim().length > 0, // Step 2
    true, // Step 3: risk profile always has default
  ];

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Back */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {sourceContract ? `Back to ${sourceContract.title}` : "Back"}
        </button>

        {/* Source banner */}
        {sourceContract && (
          <div className="flex items-center gap-3 bg-purple-50 border border-purple-200 rounded-xl px-4 py-3 mb-6">
            <Wand2 className="w-4 h-4 text-purple-600 shrink-0" />
            <div className="text-sm">
              <span className="text-purple-700 font-medium">Generating from: </span>
              <span className="text-purple-600">{sourceContract.title}</span>
            </div>
          </div>
        )}

        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          {sourceContract ? "Generate New Contract" : "Draft New Contract"}
        </h1>
        <p className="text-gray-500 text-sm mb-8">
          {sourceContract
            ? "Customize parameters based on the source contract."
            : "Step-by-step wizard to generate a new contract."}
        </p>

        {/* Step indicator */}
        <div className="flex items-center gap-0 mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center flex-1 last:flex-none">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  i < step
                    ? "bg-indigo-600 text-white"
                    : i === step
                    ? "bg-indigo-600 text-white ring-4 ring-indigo-100"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 ${i < step ? "bg-indigo-600" : "bg-gray-200"}`} />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-gray-500 mb-8 px-0">
          {STEPS.map((s, i) => (
            <span key={s} className={`text-center ${i === step ? "text-indigo-600 font-semibold" : ""}`} style={{width: `${100/STEPS.length}%`}}>
              {s}
            </span>
          ))}
        </div>

        {/* Step content */}
        <Card className="p-6 mb-6">
          {step === 0 && (
            <Step0Type params={params} update={update} types={CONTRACT_TYPES} />
          )}
          {step === 1 && (
            <Step1Parties params={params} update={update} />
          )}
          {step === 2 && (
            <Step2Terms params={params} update={update} service={draftService} />
          )}
          {step === 3 && (
            <Step3Risk params={params} update={update} />
          )}
          {step === 4 && draft && !generating && (
            <Step4Preview draft={draft} />
          )}
          {generating && (
            <div className="flex flex-col items-center py-12 gap-3">
              <Spinner size="lg" />
              <p className="text-sm text-gray-500 animate-pulse">
                Drafting contract with AI…
              </p>
            </div>
          )}
        </Card>

        {/* Navigation */}
        {!generating && step < 4 && (
          <div className="flex gap-3">
            {step > 0 && (
              <Button variant="secondary" onClick={() => setStep(step - 1)}>
                ← Previous
              </Button>
            )}
            <Button
              className="flex-1"
              disabled={!canProceed[step]}
              onClick={() => {
                if (step === 3) handleGenerate();
                else setStep(step + 1);
              }}
            >
              {step === 3 ? (
                <>
                  <Wand2 className="w-4 h-4" /> Generate Draft
                </>
              ) : (
                <>
                  Next <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        )}
        {step === 4 && draft && (
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setStep(0)}>
              Start Over
            </Button>
            <Button
              className="flex-1"
              onClick={() => router.push("/library")}
            >
              <CheckCircle className="w-4 h-4" /> Save to Library
            </Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

// ─── Step components ──────────────────────────────────────────────────────────

function Step0Type({
  params, update, types,
}: {
  params: GenerateParams;
  update: (k: keyof GenerateParams, v: unknown) => void;
  types: ContractType[];
}) {
  return (
    <div>
      <p className="text-sm font-semibold text-gray-900 mb-4">Select Contract Type</p>
      <div className="grid grid-cols-3 gap-2">
        {types.map((t) => (
          <button
            key={t}
            onClick={() => update("type", t)}
            className={`px-3 py-3 rounded-xl text-sm font-medium border transition-all duration-150 ${
              params.type === t
                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                : "border-gray-200 text-gray-600 hover:border-indigo-300 hover:bg-indigo-50/50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

function Step1Parties({
  params, update,
}: {
  params: GenerateParams;
  update: (k: keyof GenerateParams, v: unknown) => void;
}) {
  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold text-gray-900 mb-2">Party Information</p>
      {[
        { key: "partyA" as const, label: "Party A (Our Company)" },
        { key: "partyB" as const, label: "Party B (Counterparty)" },
        { key: "jurisdiction" as const, label: "Jurisdiction" },
        { key: "governingLaw" as const, label: "Governing Law" },
      ].map(({ key, label }) => (
        <div key={key}>
          <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>
          <input
            type="text"
            value={params[key] as string}
            onChange={(e) => update(key, e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      ))}
    </div>
  );
}

function Step2Terms({
  params, update, service,
}: {
  params: GenerateParams;
  update: (k: keyof GenerateParams, v: unknown) => void;
  service: typeof draftService;
}) {
  const clauses = service.getAvailableClauses(params.type);

  const toggleClause = (c: string) => {
    const current = params.additionalClauses;
    update(
      "additionalClauses",
      current.includes(c) ? current.filter((x) => x !== c) : [...current, c]
    );
  };

  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold text-gray-900 mb-2">Commercial Terms</p>
      <div className="grid grid-cols-2 gap-3">
        {[
          { key: "term" as const, label: "Contract Term", placeholder: "e.g. 2 years" },
          { key: "value" as const, label: "Contract Value", placeholder: "e.g. $500,000" },
          { key: "terminationNotice" as const, label: "Termination Notice", placeholder: "e.g. 30 days" },
          { key: "liabilityCapAmount" as const, label: "Liability Cap Amount", placeholder: "e.g. $1,000,000" },
        ].map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>
            <input
              type="text"
              value={params[key] as string}
              onChange={(e) => update(key, e.target.value)}
              placeholder={placeholder}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        ))}
      </div>

      <div>
        <label className="text-xs font-medium text-gray-600 mb-2 block">
          Liability Cap Strategy
        </label>
        <div className="flex gap-2">
          {["none", "fixed", "proportional"].map((s) => (
            <button
              key={s}
              onClick={() => update("liabilityCapStrategy", s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                params.liabilityCapStrategy === s
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-gray-200 text-gray-600 hover:border-indigo-300"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-gray-600 mb-2 block">
          Additional Clauses
        </label>
        <div className="flex flex-wrap gap-2">
          {clauses.map((c) => (
            <button
              key={c}
              onClick={() => toggleClause(c)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                params.additionalClauses.includes(c)
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-gray-200 text-gray-500 hover:border-indigo-300"
              }`}
            >
              {params.additionalClauses.includes(c) ? "✓ " : "+ "}{c}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Step3Risk({
  params, update,
}: {
  params: GenerateParams;
  update: (k: keyof GenerateParams, v: unknown) => void;
}) {
  const profiles = [
    {
      value: "low" as const,
      label: "Conservative",
      desc: "Maximally protective terms; higher chance of counterparty negotiation.",
      color: "border-green-300 bg-green-50 text-green-700",
    },
    {
      value: "medium" as const,
      label: "Balanced",
      desc: "Market-standard terms; reasonable starting point for negotiation.",
      color: "border-blue-300 bg-blue-50 text-blue-700",
    },
    {
      value: "high" as const,
      label: "Aggressive",
      desc: "Favor-our-side terms; expect significant counterparty pushback.",
      color: "border-amber-300 bg-amber-50 text-amber-700",
    },
  ];

  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold text-gray-900 mb-2">Risk & Confidentiality Profile</p>
      <div className="space-y-3">
        {profiles.map(({ value, label, desc, color }) => (
          <button
            key={value}
            onClick={() => update("riskProfile", value)}
            className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-150 ${
              params.riskProfile === value
                ? `${color} border-opacity-100`
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-sm font-semibold">{label}</span>
              {params.riskProfile === value && <CheckCircle className="w-4 h-4" />}
            </div>
            <span className="text-xs opacity-80">{desc}</span>
          </button>
        ))}
      </div>

      <div>
        <label className="text-xs font-medium text-gray-600 mb-2 block">Confidentiality Level</label>
        <div className="flex gap-2">
          {["standard", "enhanced", "strict"].map((c) => (
            <button
              key={c}
              onClick={() => update("confidentialityLevel", c)}
              className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-colors capitalize ${
                params.confidentialityLevel === c
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-gray-200 text-gray-600 hover:border-indigo-300"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Notes for AI</label>
        <textarea
          value={params.notes ?? ""}
          onChange={(e) => update("notes", e.target.value)}
          placeholder="Any specific requirements or context for the AI drafter…"
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>
    </div>
  );
}

function Step4Preview({ draft }: { draft: GeneratedDraft }) {
  const riskColor =
    draft.riskSummary.level === "high"
      ? "text-red-600 bg-red-50 border-red-200"
      : draft.riskSummary.level === "medium"
      ? "text-amber-600 bg-amber-50 border-amber-200"
      : "text-green-600 bg-green-50 border-green-200";

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <CheckCircle className="w-5 h-5 text-green-500" />
        <span className="text-sm font-semibold text-gray-900">Draft Generated Successfully</span>
      </div>

      <div className={`border rounded-xl p-4 mb-4 ${riskColor}`}>
        <div className="flex items-center gap-2 mb-1">
          <AlertTriangle className="w-4 h-4" />
          <span className="text-sm font-semibold">
            Risk Score: {draft.riskSummary.score}/100 — {draft.riskSummary.level.toUpperCase()} RISK
          </span>
        </div>
        {draft.riskSummary.highlights.map((h, i) => (
          <p key={i} className="text-xs mt-1">• {h}</p>
        ))}
        {draft.riskSummary.highlights.length === 0 && (
          <p className="text-xs mt-1">No significant risk flags identified.</p>
        )}
      </div>

      <div className="bg-gray-50 rounded-xl p-4 max-h-80 overflow-y-auto">
        <pre className="text-xs font-mono text-gray-700 whitespace-pre-wrap leading-relaxed">
          {draft.content}
        </pre>
      </div>

      <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-3 flex items-center gap-1.5">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        AI-generated draft. Requires legal review before execution.
      </p>
    </div>
  );
}
