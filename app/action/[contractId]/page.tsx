"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import { Badge, Button, Card } from "@/components/ui";
import { getContract } from "@/lib/dummy-data";
import { Search, Wand2, FilePlus, ArrowLeft, FileText, AlertTriangle, Clock } from "lucide-react";

export default function ActionChooserPage() {
  const { contractId } = useParams<{ contractId: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const source = searchParams.get("source");

  const contract = getContract(contractId);

  if (!contract) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-screen text-gray-500">
          Contract not found.
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto px-6 py-10">
        {/* Back */}
        <button
          onClick={() => router.push(source === "upload" ? "/upload" : "/library")}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {source === "upload" ? "Back to Upload" : "Back to Library"}
        </button>

        {/* Contract summary header */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-8 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <Badge variant={contract.type as any}>{contract.type}</Badge>
                {contract.status === "under_review" && (
                  <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                    <AlertTriangle className="w-3 h-3" /> Under Review
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold text-gray-900 truncate">{contract.title}</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {contract.counterparty}
                {contract.pages && <span className="ml-2">· {contract.pages} pages</span>}
                {contract.value && (
                  <span className="ml-2 text-indigo-600 font-medium">
                    · ${contract.value.toLocaleString()}
                  </span>
                )}
              </p>
            </div>
          </div>

          {contract.summary && (
            <p className="text-sm text-gray-600 mt-4 p-3 bg-gray-50 rounded-lg leading-relaxed">
              {contract.summary}
            </p>
          )}

          <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-3">
            <Clock className="w-3.5 h-3.5" />
            Estimated analysis time: ~2 minutes
          </div>
        </div>

        {/* Action heading */}
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          What do you want to do?
        </h1>
        <p className="text-gray-500 text-sm mb-8">
          Choose an action for <strong>{contract.title}</strong>.
        </p>

        {/* 3 action options */}
        <div className="space-y-4">
          <BigActionCard
            icon={<Search className="w-6 h-6" />}
            color="indigo"
            title="Review & Redline"
            description="AI-powered risk analysis: get a full summary, clause-by-clause risk heatmap, and actionable redline suggestions you can accept or reject."
            features={["Risk heatmap", "Redline suggestions", "Apply / reject / escalate", "Task creation"]}
            cta="Start Review"
            primary
            onClick={() => router.push(`/review/${contractId}`)}
          />

          <BigActionCard
            icon={<Wand2 className="w-6 h-6" />}
            color="purple"
            title="Generate New from This Contract"
            description="Use this contract as a template to generate a new agreement with different parties, terms, or risk profile."
            features={["Auto-filled parameters", "Customizable terms", "Risk profile selection", "Instant draft"]}
            cta="Generate from Template"
            onClick={() => router.push(`/generate?sourceId=${contractId}`)}
          />

          <BigActionCard
            icon={<FilePlus className="w-6 h-6" />}
            color="emerald"
            title="Create Matter & Assign Team"
            description="Open a legal matter for this contract, get a staffing estimate, and assign team members with auto-generated task checklists."
            features={["Staffing estimate", "Role-based assignment", "Auto task checklist", "Deadline tracking"]}
            cta="Open Matter"
            onClick={() => router.push(`/matters?contractId=${contractId}`)}
          />
        </div>
      </div>
    </AppLayout>
  );
}

// ─── Big Action Card ──────────────────────────────────────────────────────────

function BigActionCard({
  icon,
  color,
  title,
  description,
  features,
  cta,
  onClick,
  primary,
}: {
  icon: React.ReactNode;
  color: "indigo" | "purple" | "emerald";
  title: string;
  description: string;
  features: string[];
  cta: string;
  onClick: () => void;
  primary?: boolean;
}) {
  const colorMap = {
    indigo: {
      icon: "bg-indigo-100 text-indigo-600",
      ring: primary ? "ring-2 ring-indigo-500" : "",
      cta: "bg-indigo-600 hover:bg-indigo-700 text-white",
      dot: "bg-indigo-400",
    },
    purple: {
      icon: "bg-purple-100 text-purple-600",
      ring: "",
      cta: "bg-purple-600 hover:bg-purple-700 text-white",
      dot: "bg-purple-400",
    },
    emerald: {
      icon: "bg-emerald-100 text-emerald-600",
      ring: "",
      cta: "bg-emerald-600 hover:bg-emerald-700 text-white",
      dot: "bg-emerald-400",
    },
  };

  const c = colorMap[color];

  return (
    <div
      className={`bg-white border border-gray-200 rounded-2xl p-6 shadow-sm ${c.ring} hover:shadow-md transition-all duration-200`}
    >
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${c.icon}`}>
          {icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-4 mb-2 flex-wrap">
            <h3 className="text-lg font-bold text-gray-900">
              {title}
              {primary && (
                <span className="ml-2 text-xs font-normal text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                  Recommended
                </span>
              )}
            </h3>
          </div>
          <p className="text-sm text-gray-500 leading-relaxed mb-4">{description}</p>

          {/* Features */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-5">
            {features.map((f) => (
              <div key={f} className="flex items-center gap-1.5 text-xs text-gray-500">
                <div className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                {f}
              </div>
            ))}
          </div>

          <button
            onClick={onClick}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors duration-150 ${c.cta}`}
          >
            {cta} →
          </button>
        </div>
      </div>
    </div>
  );
}
