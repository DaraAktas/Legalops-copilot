"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import {
  Badge, Button, Card, TabList, RiskBadge, RiskScoreRing,
  ProgressBar, Spinner, SectionHeader,
} from "@/components/ui";
import { InlineDiff } from "@/components/ui/DiffView";
import { CommentThread } from "@/components/ui/CommentThread";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { ReviewSkeleton } from "@/components/ui/Skeleton";
import { PlaybookBadge } from "@/components/ui/PlaybookBadge";
import { findPlaybookPosition, assessPlaybookStatus } from "@/lib/playbook-data";
import { getContract, RISK_ITEMS, SUMMARIES, SUGGESTIONS } from "@/lib/dummy-data";
import { auditLog } from "@/lib/audit-log";
import type { RiskItem, Suggestion, ContractSummary, Comment } from "@/lib/types";
import {
  ArrowLeft, CheckCircle, XCircle, MessageSquare,
  AlertTriangle, Info, TrendingDown, Flag,
  ChevronRight, Shield, Briefcase, PlusCircle, Users,
} from "lucide-react";

type TabId = "summary" | "risk" | "suggestions" | "redline" | "audit";

let commentCounter = 0;
function mkComment(
  contractId: string,
  text: string,
  suggestionId?: string,
  author = "You"
): Comment {
  return {
    id: `c-${++commentCounter}-${Date.now()}`,
    contractId,
    suggestionId,
    author,
    text,
    createdAt: new Date().toISOString(),
    resolved: false,
  };
}

export default function ReviewPage() {
  const { contractId } = useParams<{ contractId: string }>();
  const router = useRouter();

  const contract = getContract(contractId);
  const [activeTab, setActiveTab] = useState<TabId>("summary");
  const [loading, setLoading] = useState(true);
  const [riskItems, setRiskItems] = useState<RiskItem[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [summary, setSummary] = useState<ContractSummary | null>(null);
  const [selectedRisk, setSelectedRisk] = useState<RiskItem | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [createTaskModal, setCreateTaskModal] = useState<{ suggestionId: string; clause: string } | null>(null);

  // Simulate AI agents running
  useEffect(() => {
    const timer = setTimeout(() => {
      const items = RISK_ITEMS[contractId] ?? [];
      const sugs = SUGGESTIONS[contractId] ?? [];
      const sum = SUMMARIES[contractId] ?? null;

      setRiskItems(items);
      setSuggestions(sugs);
      setSummary(sum);
      setLoading(false);

      // Record to audit log
      auditLog.record({
        agentName: "OrchestratorAgent",
        action: "review_pipeline_complete",
        contractId,
        output: { riskItems: items.length, suggestions: sugs.length, riskScore: sum?.riskScore },
        isMock: true,
      });
    }, 900);
    return () => clearTimeout(timer);
  }, [contractId]);

  const handleApply = useCallback((id: string) => {
    setSuggestions((s) =>
      s.map((sug) => (sug.id === id ? { ...sug, status: "applied" } : sug))
    );
    auditLog.record({ agentName: "User", action: "apply_suggestion", contractId, output: { suggestionId: id }, isMock: false });
  }, [contractId]);

  const handleReject = useCallback((id: string) => {
    setSuggestions((s) =>
      s.map((sug) => (sug.id === id ? { ...sug, status: "rejected" } : sug))
    );
    auditLog.record({ agentName: "User", action: "reject_suggestion", contractId, output: { suggestionId: id }, isMock: false });
  }, [contractId]);

  const handleAcceptRisk = useCallback((id: string) => {
    setRiskItems((r) =>
      r.map((item) => (item.id === id ? { ...item, status: "accepted" } : item))
    );
  }, []);

  const handleAddComment = useCallback((text: string, suggestionId?: string) => {
    setComments((prev) => [...prev, mkComment(contractId, text, suggestionId)]);
  }, [contractId]);

  const handleResolveComment = useCallback((id: string) => {
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, resolved: true } : c))
    );
  }, []);

  const pendingSuggestions = useMemo(
    () => suggestions.filter((s) => s.status === "pending"),
    [suggestions]
  );

  const tabs = useMemo(() => [
    { id: "summary" as TabId, label: "Summary" },
    { id: "risk" as TabId, label: "Risk", count: riskItems.filter((r) => r.risk === "high" && r.status !== "accepted").length },
    { id: "suggestions" as TabId, label: "Suggestions", count: pendingSuggestions.length },
    { id: "redline" as TabId, label: "Redline" },
    { id: "audit" as TabId, label: "Audit Log" },
  ], [riskItems, pendingSuggestions]);

  if (!contract) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-64 gap-2 text-gray-500">
          <Info className="w-8 h-8 opacity-40" />
          <p>Contract not found.</p>
          <Button variant="secondary" size="sm" onClick={() => router.push("/library")}>
            Back to Library
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <ErrorBoundary>
      <AppLayout>
        <div className="flex flex-col h-screen overflow-hidden">
          {/* ── Top bar ─────────────────────────────────────────────────── */}
          <div className="bg-white border-b border-gray-200 px-6 py-3.5 flex items-center gap-3 shrink-0">
            <button
              onClick={() => router.push(`/action/${contractId}`)}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Badge variant={contract.type as any}>{contract.type}</Badge>
                <h1 className="text-sm font-semibold text-gray-900 truncate">
                  {contract.title}
                </h1>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">{contract.counterparty}</p>
            </div>

            {!loading && summary && <RiskScoreRing score={summary.riskScore} />}

            <Button
              variant="secondary"
              size="sm"
              onClick={() => router.push(`/matters?contractId=${contractId}`)}
            >
              <Briefcase className="w-3.5 h-3.5" />
              Open Matter
            </Button>
          </div>

          {/* ── Main split ──────────────────────────────────────────────── */}
          <div className="flex flex-1 overflow-hidden">
            {/* LEFT: Contract text */}
            <div className="w-[40%] border-r border-gray-200 bg-white overflow-y-auto shrink-0">
              <div className="p-5">
                <p className="text-xs text-gray-400 uppercase font-semibold tracking-wider mb-3">
                  Contract Text
                </p>
                {contract.content ? (
                  <pre className="contract-text text-xs leading-relaxed">{contract.content}</pre>
                ) : (
                  <div className="flex flex-col items-center justify-center h-48 text-gray-400 gap-2">
                    <Info className="w-7 h-7" />
                    <p className="text-sm">Full text not available.</p>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: Analysis */}
            <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
              {loading ? (
                <ReviewSkeleton />
              ) : (
                <>
                  <div className="bg-white px-6 pt-4 shrink-0">
                    <TabList
                      tabs={tabs}
                      active={activeTab}
                      onChange={(id) => setActiveTab(id as TabId)}
                    />
                  </div>
                  <div className="flex-1 overflow-y-auto p-6">
                    {activeTab === "summary" && summary && (
                      <SummaryTab summary={summary} />
                    )}
                    {activeTab === "risk" && (
                      <RiskTab
                        items={riskItems}
                        selected={selectedRisk}
                        onSelect={setSelectedRisk}
                        onAccept={handleAcceptRisk}
                        comments={comments}
                        onAddComment={(text, id) => handleAddComment(text, id)}
                        onResolveComment={handleResolveComment}
                        contractId={contractId}
                      />
                    )}
                    {activeTab === "suggestions" && (
                      <SuggestionsTab
                        suggestions={suggestions}
                        onApply={handleApply}
                        onReject={handleReject}
                        onCreateTask={(id, clause) => setCreateTaskModal({ suggestionId: id, clause })}
                        comments={comments}
                        onAddComment={(text, id) => handleAddComment(text, id)}
                        onResolveComment={handleResolveComment}
                        contractId={contractId}
                      />
                    )}
                    {activeTab === "redline" && (
                      <RedlineTab suggestions={suggestions} />
                    )}
                    {activeTab === "audit" && (
                      <AuditTab contractId={contractId} />
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ── Create Task modal ────────────────────────────────────────── */}
        {createTaskModal && (
          <CreateTaskModal
            clause={createTaskModal.clause}
            onConfirm={(assignee) => {
              auditLog.record({ agentName: "User", action: "create_task", contractId, output: { clause: createTaskModal.clause, assignee }, isMock: false });
              setCreateTaskModal(null);
              router.push(`/matters?contractId=${contractId}&task=${encodeURIComponent(createTaskModal.clause)}`);
            }}
            onClose={() => setCreateTaskModal(null)}
          />
        )}
      </AppLayout>
    </ErrorBoundary>
  );
}

// ─── Summary Tab ──────────────────────────────────────────────────────────────

function SummaryTab({ summary }: { summary: ContractSummary }) {
  return (
    <div className="space-y-4">
      <Card>
        <div className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4 text-indigo-600" />
            <span className="text-sm font-semibold text-gray-900">Executive Brief</span>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">{summary.brief}</p>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Parties", value: summary.keyParties.join(" · ") },
          { label: "Term", value: summary.term },
          { label: "Value", value: summary.value ?? "Not specified" },
          { label: "Governing Law", value: summary.governingLaw },
        ].map(({ label, value }) => (
          <Card key={label} className="p-4">
            <p className="text-xs text-gray-400 mb-1">{label}</p>
            <p className="text-sm font-medium text-gray-900">{value}</p>
          </Card>
        ))}
      </div>

      {summary.redFlags.length > 0 && (
        <Card>
          <div className="p-5">
            <p className="text-sm font-semibold text-red-700 mb-3 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Red Flags
            </p>
            <ul className="space-y-2">
              {summary.redFlags.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-red-600 bg-red-50 p-2.5 rounded-lg">
                  <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      )}

      <Card>
        <div className="p-5">
          <p className="text-sm font-semibold text-gray-900 mb-3">Key Obligations</p>
          <ul className="space-y-2">
            {summary.keyObligations.map((o, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                {o}
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <Card>
        <div className="p-5">
          <p className="text-sm font-semibold text-gray-900 mb-3">Critical Dates</p>
          <div className="space-y-2">
            {summary.criticalDates.map((d, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-500">{d.label}</span>
                <span className="font-medium text-gray-900">{d.date}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

// ─── Risk Tab ─────────────────────────────────────────────────────────────────

function RiskTab({
  items, selected, onSelect, onAccept,
  comments, onAddComment, onResolveComment, contractId,
}: {
  items: RiskItem[];
  selected: RiskItem | null;
  onSelect: (r: RiskItem | null) => void;
  onAccept: (id: string) => void;
  comments: Comment[];
  onAddComment: (text: string, id?: string) => void;
  onResolveComment: (id: string) => void;
  contractId: string;
}) {
  const groups = [
    { level: "high" as const, label: "High Risk", textColor: "text-red-600" },
    { level: "medium" as const, label: "Medium Risk", textColor: "text-amber-600" },
    { level: "low" as const, label: "Low Risk", textColor: "text-green-600" },
  ];

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <p className="text-sm font-semibold text-gray-900 mb-3">Risk Distribution</p>
        {groups.map(({ level, label }) => {
          const count = items.filter((i) => i.risk === level && i.status !== "accepted").length;
          return (
            <div key={level} className="flex items-center gap-3 mb-2">
              <span className="text-xs w-24 text-gray-500">{label}</span>
              <ProgressBar value={count} max={Math.max(items.length, 1)}
                color={level === "high" ? "red" : level === "medium" ? "amber" : "green"} />
              <span className="text-xs font-semibold text-gray-700 w-4">{count}</span>
            </div>
          );
        })}
      </Card>

      {groups.map(({ level, label, textColor }) => {
        const groupItems = items.filter((i) => i.risk === level);
        if (groupItems.length === 0) return null;
        return (
          <div key={level}>
            <p className={`text-xs font-semibold uppercase tracking-wider px-1 mb-2 ${textColor}`}>
              {label} · {groupItems.filter((i) => i.status !== "accepted").length} pending
            </p>
            <div className="space-y-2">
              {groupItems.map((item) => (
                <RiskItemCard
                  key={item.id}
                  item={item}
                  active={selected?.id === item.id}
                  onClick={() => onSelect(selected?.id === item.id ? null : item)}
                  onAccept={() => onAccept(item.id)}
                  comments={comments}
                  onAddComment={(text) => onAddComment(text, item.id)}
                  onResolveComment={onResolveComment}
                  contractId={contractId}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function RiskItemCard({
  item, active, onClick, onAccept,
  comments, onAddComment, onResolveComment, contractId,
}: {
  item: RiskItem; active: boolean;
  onClick: () => void; onAccept: () => void;
  comments: Comment[]; onAddComment: (t: string) => void;
  onResolveComment: (id: string) => void; contractId: string;
}) {
  const activeBg = { high: "bg-red-50 border-red-200", medium: "bg-amber-50 border-amber-200", low: "bg-green-50 border-green-200" };

  return (
    <div
      onClick={onClick}
      className={`border rounded-xl p-4 cursor-pointer transition-all duration-150 ${
        item.status === "accepted"
          ? "border-gray-100 bg-gray-50 opacity-60"
          : active
          ? `${activeBg[item.risk]} shadow-sm`
          : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            <RiskBadge level={item.risk} />
            {item.section && <span className="text-xs text-gray-400 font-mono">{item.section}</span>}
            {item.status === "accepted" && (
              <span className="text-xs text-green-600 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Reviewed
              </span>
            )}
          </div>
          <p className="text-sm font-semibold text-gray-900">{item.clause}</p>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">{item.description}</p>

          {active && (
            <div className="mt-3 space-y-2" onClick={(e) => e.stopPropagation()}>
              {item.flags.length > 0 && (
                <div className="flex gap-1 flex-wrap">
                  {item.flags.map((f) => (
                    <span key={f} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full flex items-center gap-1">
                      <Flag className="w-2.5 h-2.5" /> {f}
                    </span>
                  ))}
                </div>
              )}
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-xs font-semibold text-gray-700 mb-1">AI Suggestion</p>
                <p className="text-xs text-gray-600 leading-relaxed">{item.suggestion}</p>
              </div>
              {item.originalText && item.revisedText && (
                <InlineDiff original={item.originalText} revised={item.revisedText} />
              )}
              {item.status !== "accepted" && (
                <button
                  onClick={(e) => { e.stopPropagation(); onAccept(); }}
                  className="text-xs text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors"
                >
                  Mark as Reviewed ✓
                </button>
              )}
              <CommentThread
                contractId={contractId}
                suggestionId={item.id}
                comments={comments}
                onAdd={onAddComment}
                onResolve={onResolveComment}
              />
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="text-lg font-bold text-gray-900">{item.score}</span>
          <span className="text-xs text-gray-400">/100</span>
          <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${active ? "rotate-90" : ""}`} />
        </div>
      </div>
    </div>
  );
}

// ─── Suggestions Tab ──────────────────────────────────────────────────────────

function SuggestionsTab({
  suggestions, onApply, onReject, onCreateTask,
  comments, onAddComment, onResolveComment, contractId,
}: {
  suggestions: Suggestion[];
  onApply: (id: string) => void;
  onReject: (id: string) => void;
  onCreateTask: (id: string, clause: string) => void;
  comments: Comment[];
  onAddComment: (text: string, id?: string) => void;
  onResolveComment: (id: string) => void;
  contractId: string;
}) {
  if (suggestions.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <CheckCircle className="w-10 h-10 mx-auto mb-2 opacity-40" />
        <p>No suggestions for this contract.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {suggestions.map((sug) => (
        <Card key={sug.id} className={sug.status !== "pending" ? "opacity-70" : ""}>
          <div className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <RiskBadge level={sug.risk} />
                  <Badge variant="outline">{sug.type}</Badge>
                  {sug.status !== "pending" && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      sug.status === "applied" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                    }`}>
                      {sug.status === "applied" ? "✓ Applied" : "✗ Rejected"}
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-gray-900">{sug.clause}</p>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{sug.reason}</p>
              </div>
            </div>

            {/* Inline diff */}
            <InlineDiff original={sug.originalText} revised={sug.suggestedText} />

            {/* Firm playbook position */}
            {(() => {
              const pb = findPlaybookPosition(sug.clause);
              if (!pb) return null;
              const status = assessPlaybookStatus(pb.id, sug.originalText, sug.status === "applied" ? sug.suggestedText : undefined);
              return (
                <div className="mt-3">
                  <PlaybookBadge position={pb} status={status} />
                </div>
              );
            })()}

            {/* Actions */}
            {sug.status === "pending" && (
              <div className="flex gap-2 mt-3 flex-wrap">
                <button onClick={() => onApply(sug.id)}
                  className="flex items-center gap-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 px-3 py-1.5 rounded-lg transition-colors">
                  <CheckCircle className="w-3.5 h-3.5" /> Apply
                </button>
                <button onClick={() => onReject(sug.id)}
                  className="flex items-center gap-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition-colors">
                  <XCircle className="w-3.5 h-3.5" /> Reject
                </button>
                <button onClick={() => onCreateTask(sug.id, sug.clause)}
                  className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors">
                  <PlusCircle className="w-3.5 h-3.5" /> Create Task
                </button>
              </div>
            )}

            {/* Comments */}
            <CommentThread
              contractId={contractId}
              suggestionId={sug.id}
              comments={comments}
              onAdd={(text) => onAddComment(text, sug.id)}
              onResolve={onResolveComment}
            />
          </div>
        </Card>
      ))}
    </div>
  );
}

// ─── Redline Tab ──────────────────────────────────────────────────────────────

function RedlineTab({ suggestions }: { suggestions: Suggestion[] }) {
  const applied = suggestions.filter((s) => s.status === "applied");
  const pending = suggestions.filter((s) => s.status === "pending");

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingDown className="w-4 h-4 text-indigo-600" />
          <p className="text-sm font-semibold text-gray-900">Redline Summary</p>
        </div>
        <div className="grid grid-cols-3 gap-3 mb-3">
          {[
            { label: "Applied", count: applied.length, bg: "bg-green-50", text: "text-green-700" },
            { label: "Pending", count: pending.length, bg: "bg-amber-50", text: "text-amber-700" },
            { label: "Total", count: suggestions.length, bg: "bg-gray-50", text: "text-gray-700" },
          ].map(({ label, count, bg, text }) => (
            <div key={label} className={`text-center p-3 ${bg} rounded-lg`}>
              <div className={`text-2xl font-bold ${text}`}>{count}</div>
              <div className={`text-xs ${text}`}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {suggestions.map((sug, i) => (
        <div key={sug.id} className={`border rounded-xl p-4 ${
          sug.status === "applied" ? "border-green-200 bg-green-50/50"
          : sug.status === "rejected" ? "border-gray-200 bg-gray-50 opacity-50"
          : "border-amber-200 bg-amber-50/50"
        }`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-gray-400">#{i + 1}</span>
              <span className="text-sm font-semibold text-gray-800">{sug.clause}</span>
              <RiskBadge level={sug.risk} />
            </div>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              sug.status === "applied" ? "text-green-700 bg-green-100"
              : sug.status === "rejected" ? "text-gray-500 bg-gray-100"
              : "text-amber-700 bg-amber-100"
            }`}>
              {sug.status === "applied" ? "✓ Applied" : sug.status === "rejected" ? "✗ Rejected" : "Pending"}
            </span>
          </div>
          <InlineDiff original={sug.originalText} revised={sug.suggestedText} />
        </div>
      ))}

      {suggestions.length === 0 && (
        <div className="text-center py-12 text-gray-400 text-sm">No changes to show.</div>
      )}
    </div>
  );
}

// ─── Audit Tab ────────────────────────────────────────────────────────────────

function AuditTab({ contractId }: { contractId: string }) {
  const entries = auditLog.getFor(contractId);

  if (entries.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400 text-sm">
        No agent activity recorded yet.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-gray-400 mb-3">
        All agent actions for this contract — newest first.
      </p>
      {entries.map((e) => (
        <div key={e.id} className="bg-white border border-gray-200 rounded-lg px-4 py-3">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                {e.agentName}
              </span>
              <span className="text-xs text-gray-600">{e.action.replace(/_/g, " ")}</span>
              {e.isMock && (
                <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">mock</span>
              )}
            </div>
            <span className="text-xs text-gray-400">
              {new Date(e.timestamp).toLocaleTimeString("en-GB")}
            </span>
          </div>
          <pre className="text-xs text-gray-500 font-mono truncate">
            {JSON.stringify(e.output)}
          </pre>
        </div>
      ))}
    </div>
  );
}

// ─── Create Task Modal ────────────────────────────────────────────────────────

function CreateTaskModal({
  clause, onConfirm, onClose,
}: {
  clause: string; onConfirm: (assignee: string) => void; onClose: () => void;
}) {
  const [assignee, setAssignee] = useState("t2"); // default: Senior Associate

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-base font-bold text-gray-900 mb-1">Create Task</h2>
        <p className="text-sm text-gray-500 mb-4">
          Create a task from suggestion: <strong>{clause}</strong>
        </p>
        <div className="mb-4">
          <label className="text-xs font-medium text-gray-600 block mb-1">Assign to</label>
          <select
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="t1">Sarah Chen — Partner</option>
            <option value="t2">Marcus Webb — Senior Associate</option>
            <option value="t3">Ayesha Patel — Associate</option>
            <option value="t4">Tom Reinholt — Associate</option>
            <option value="t5">Lisa Park — Paralegal</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={() => onConfirm(assignee)}
            className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
            Create & Open Matter
          </button>
        </div>
      </div>
    </div>
  );
}
