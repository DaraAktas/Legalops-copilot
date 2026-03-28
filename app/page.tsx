"use client";

import { useRouter } from "next/navigation";
import { Upload, FolderOpen, FilePlus, Scale, ArrowRight, Sparkles, BarChart2, Calendar } from "lucide-react";
import { CONTRACTS } from "@/lib/dummy-data";

export default function OnboardingPage() {
  const router = useRouter();
  const hasLibrary = CONTRACTS.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 px-8 py-6">
        <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
          <Scale className="w-5 h-5 text-white" />
        </div>
        <div>
          <span className="text-white font-bold text-lg leading-tight">LegalOps Copilot</span>
          <span className="ml-2 text-xs text-indigo-400 bg-indigo-900/50 px-2 py-0.5 rounded-full border border-indigo-800">
            MVP
          </span>
        </div>
      </header>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
        <div className="text-center mb-12 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-indigo-400 text-sm font-medium mb-5 bg-indigo-900/30 px-4 py-2 rounded-full border border-indigo-800/50">
            <Sparkles className="w-3.5 h-3.5" />
            Multi-Agent Legal Intelligence
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            Smarter contracts,<br />
            <span className="text-indigo-400">faster decisions</span>
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed">
            Review risks, redline clauses, generate new agreements, and assign
            your legal team — all in one intelligent platform.
          </p>
        </div>

        {/* 3 action cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-4xl">
          {/* Card 1: Upload */}
          <ActionCard
            icon={<Upload className="w-8 h-8" />}
            iconBg="bg-indigo-600"
            title="Upload a Contract"
            description="Upload an existing PDF, DOCX, or paste contract text for instant review and risk analysis."
            cta="Upload & Review"
            onClick={() => router.push("/upload")}
            primary
          />

          {/* Card 2: Library */}
          <ActionCard
            icon={<FolderOpen className="w-8 h-8" />}
            iconBg="bg-purple-600"
            title="Select from Library"
            description={
              hasLibrary
                ? `${CONTRACTS.length} contracts available. Pick one to review or use as a template.`
                : "No contracts yet. Start by uploading your first contract."
            }
            cta={hasLibrary ? "Browse Library" : "Library is empty"}
            onClick={() => hasLibrary && router.push("/library")}
            disabled={!hasLibrary}
          />

          {/* Card 3: Draft new */}
          <ActionCard
            icon={<FilePlus className="w-8 h-8" />}
            iconBg="bg-emerald-600"
            title="Draft New Contract"
            description="Create a new contract from scratch with our step-by-step wizard. Choose type, parties, and risk profile."
            cta="Start Drafting"
            onClick={() => router.push("/generate")}
          />
        </div>

        {/* Intelligence shortcuts */}
        <div className="mt-8 flex gap-3">
          <button
            onClick={() => router.push("/analytics")}
            className="flex items-center gap-2 text-sm text-slate-300 hover:text-white border border-slate-700 hover:border-indigo-500 px-4 py-2 rounded-lg transition-colors"
          >
            <BarChart2 className="w-4 h-4 text-indigo-400" />
            Portfolio Analytics
            <ArrowRight className="w-3.5 h-3.5 opacity-60" />
          </button>
          <button
            onClick={() => router.push("/obligations")}
            className="flex items-center gap-2 text-sm text-slate-300 hover:text-white border border-slate-700 hover:border-indigo-500 px-4 py-2 rounded-lg transition-colors"
          >
            <Calendar className="w-4 h-4 text-indigo-400" />
            Obligation Tracker
            <ArrowRight className="w-3.5 h-3.5 opacity-60" />
          </button>
        </div>

        {/* Stats bar */}
        <div className="mt-10 flex gap-10 text-center">
          {[
            { value: `${CONTRACTS.length}`, label: "Contracts in Library" },
            { value: "4", label: "AI Agents Ready" },
            { value: "~2 min", label: "Avg. Review Time" },
          ].map(({ value, label }) => (
            <div key={label}>
              <div className="text-2xl font-bold text-white">{value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Action Card ──────────────────────────────────────────────────────────────

function ActionCard({
  icon,
  iconBg,
  title,
  description,
  cta,
  onClick,
  primary,
  disabled,
}: {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  description: string;
  cta: string;
  onClick?: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={`
        relative flex flex-col p-6 rounded-2xl border transition-all duration-200 group
        ${disabled
          ? "border-slate-700 bg-slate-800/30 cursor-not-allowed opacity-50"
          : primary
          ? "border-indigo-500/50 bg-indigo-900/20 cursor-pointer hover:bg-indigo-900/40 hover:border-indigo-400 hover:shadow-lg hover:shadow-indigo-900/50"
          : "border-slate-700 bg-slate-800/30 cursor-pointer hover:bg-slate-800/60 hover:border-slate-600"
        }
      `}
    >
      {primary && (
        <div className="absolute top-3 right-3">
          <span className="text-xs text-indigo-400 bg-indigo-900/50 px-2 py-0.5 rounded-full border border-indigo-700">
            Recommended
          </span>
        </div>
      )}

      <div className={`w-14 h-14 ${iconBg} rounded-xl flex items-center justify-center mb-4 text-white shadow-lg`}>
        {icon}
      </div>

      <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed flex-1">{description}</p>

      <div className={`mt-5 flex items-center gap-1.5 text-sm font-medium transition-colors duration-150 ${
        disabled ? "text-slate-600" : primary ? "text-indigo-400 group-hover:text-indigo-300" : "text-slate-400 group-hover:text-white"
      }`}>
        {cta}
        {!disabled && <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />}
      </div>
    </div>
  );
}
