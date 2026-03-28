"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import { Badge, Button, Card, StatusBadge, SectionHeader } from "@/components/ui";
import { CONTRACTS } from "@/lib/dummy-data";
import type { Contract, ContractType, ContractVersion } from "@/lib/types";
import {
  Search, FileText, Calendar, Building2, ArrowRight,
  History, Tag, StickyNote, X, Plus, Check, ChevronRight,
  GitBranch, Clock,
} from "lucide-react";

// ─── In-memory per-session contract metadata ─────────────────────────────────
// In production, persist via API routes + database.

type ContractMeta = {
  notes: string;
  tags: string[];
  versions: ContractVersion[];
};

function buildInitialMeta(): Record<string, ContractMeta> {
  return Object.fromEntries(
    CONTRACTS.map((c) => [
      c.id,
      {
        notes: c.notes ?? "",
        tags: [...c.tags],
        versions: c.versions ?? [
          {
            version: 1,
            label: "v1 — original",
            content: c.content ?? "(no content uploaded)",
            createdAt: c.date,
            appliedSuggestions: [],
          },
        ],
      },
    ])
  );
}

const CONTRACT_TYPES: ContractType[] = [
  "NDA", "MSA", "SOW", "Employment", "SaaS", "Lease", "Partnership",
];

const SUGGESTED_TAGS = [
  "urgent", "high-value", "expiring-soon", "needs-review", "template", "signed",
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LibraryPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"date" | "title" | "value">("date");
  const [meta, setMeta] = useState<Record<string, ContractMeta>>(buildInitialMeta);
  const [managingId, setManagingId] = useState<string | null>(null);

  const filtered = CONTRACTS.filter((c) => {
    if (typeFilter !== "all" && c.type !== typeFilter) return false;
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (query) {
      const q = query.toLowerCase();
      const m = meta[c.id];
      return (
        c.title.toLowerCase().includes(q) ||
        c.counterparty.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q)) ||
        m.notes.toLowerCase().includes(q)
      );
    }
    return true;
  }).sort((a, b) => {
    if (sortBy === "date") return b.date.localeCompare(a.date);
    if (sortBy === "title") return a.title.localeCompare(b.title);
    if (sortBy === "value") return (b.value ?? 0) - (a.value ?? 0);
    return 0;
  });

  const updateMeta = useCallback((id: string, patch: Partial<ContractMeta>) => {
    setMeta((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  }, []);

  const managingContract = managingId
    ? CONTRACTS.find((c) => c.id === managingId) ?? null
    : null;
  const managingMeta = managingId ? meta[managingId] : null;

  return (
    <AppLayout>
      <div className="flex h-full overflow-hidden">
        {/* Main panel */}
        <div className="flex-1 px-8 py-8 overflow-y-auto">
          <SectionHeader
            title="Contract Library"
            subtitle={`${CONTRACTS.length} contracts · ${filtered.length} shown`}
            action={<Button onClick={() => router.push("/upload")}>+ Upload New</Button>}
          />

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-6">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title, counterparty, tag, or note…"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Types</option>
              {CONTRACT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="under_review">Under Review</option>
              <option value="executed">Executed</option>
              <option value="expired">Expired</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="date">Sort: Date</option>
              <option value="title">Sort: Title</option>
              <option value="value">Sort: Value</option>
            </select>
          </div>

          {/* Grid */}
          {filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="text-base font-medium">No contracts found</p>
              <p className="text-sm mt-1">Try adjusting your filters or upload a new contract.</p>
            </div>
          ) : (
            <div className={`grid gap-4 ${managingId ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"}`}>
              {filtered.map((contract) => (
                <ContractCard
                  key={contract.id}
                  contract={contract}
                  meta={meta[contract.id]}
                  isManaging={managingId === contract.id}
                  onOpen={() => router.push(`/action/${contract.id}`)}
                  onManage={() => setManagingId(managingId === contract.id ? null : contract.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right drawer */}
        {managingContract && managingMeta && (
          <ManagePanel
            contract={managingContract}
            meta={managingMeta}
            onClose={() => setManagingId(null)}
            onUpdate={(patch) => updateMeta(managingContract.id, patch)}
          />
        )}
      </div>
    </AppLayout>
  );
}

// ─── Contract Card ────────────────────────────────────────────────────────────

function ContractCard({
  contract, meta, isManaging, onOpen, onManage,
}: {
  contract: Contract;
  meta: ContractMeta;
  isManaging: boolean;
  onOpen: () => void;
  onManage: () => void;
}) {
  return (
    <Card
      className={`flex flex-col p-5 group transition-all ${
        isManaging ? "ring-2 ring-indigo-500 shadow-md" : ""
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <Badge variant={contract.type as any}>{contract.type}</Badge>
        <StatusBadge status={contract.status} />
      </div>

      <h3
        className="font-semibold text-gray-900 mb-1 text-sm leading-snug line-clamp-2 cursor-pointer hover:text-indigo-600 transition-colors"
        onClick={onOpen}
      >
        {contract.title}
      </h3>

      <div className="space-y-1 mb-3">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Building2 className="w-3.5 h-3.5" />
          {contract.counterparty}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Calendar className="w-3.5 h-3.5" />
          {new Date(contract.date).toLocaleDateString("en-US", {
            year: "numeric", month: "short", day: "numeric",
          })}
          {contract.expiryDate && (
            <span className="text-gray-400">
              {" → "}
              {new Date(contract.expiryDate).toLocaleDateString("en-US", {
                year: "numeric", month: "short",
              })}
            </span>
          )}
        </div>
      </div>

      {contract.value && (
        <div className="text-xs font-semibold text-indigo-600 mb-2">
          ${contract.value.toLocaleString()}
        </div>
      )}

      {meta.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {meta.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">
              {tag}
            </span>
          ))}
          {meta.tags.length > 3 && (
            <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-400 rounded-full">
              +{meta.tags.length - 3}
            </span>
          )}
        </div>
      )}

      {meta.notes && (
        <p className="text-xs text-gray-400 italic line-clamp-1 mb-2">
          &quot;{meta.notes}&quot;
        </p>
      )}

      <div className="mt-auto pt-2 border-t border-gray-100 flex items-center justify-between">
        <button
          onClick={onOpen}
          className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          Open <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
        <button
          onClick={onManage}
          title="Manage versions, notes & tags"
          className={`flex items-center gap-1.5 text-xs font-medium transition-colors px-2 py-1 rounded-lg ${
            isManaging
              ? "text-indigo-600 bg-indigo-50"
              : "text-gray-400 hover:text-gray-700 hover:bg-gray-50"
          }`}
        >
          <History className="w-3.5 h-3.5" />
          v{meta.versions.length}
          {meta.notes && <StickyNote className="w-3 h-3" />}
        </button>
      </div>
    </Card>
  );
}

// ─── Manage Panel ─────────────────────────────────────────────────────────────

function ManagePanel({
  contract, meta, onClose, onUpdate,
}: {
  contract: Contract;
  meta: ContractMeta;
  onClose: () => void;
  onUpdate: (patch: Partial<ContractMeta>) => void;
}) {
  const [tab, setTab] = useState<"versions" | "notes" | "tags">("versions");
  const [notesDraft, setNotesDraft] = useState(meta.notes);
  const [notesSaved, setNotesSaved] = useState(false);
  const [newTag, setNewTag] = useState("");

  const saveNotes = () => {
    onUpdate({ notes: notesDraft });
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2000);
  };

  const addTagValue = (value: string) => {
    const t = value.trim().toLowerCase().replace(/\s+/g, "-");
    if (!t || meta.tags.includes(t)) return;
    onUpdate({ tags: [...meta.tags, t] });
    setNewTag("");
  };

  const removeTag = (tag: string) => {
    onUpdate({ tags: meta.tags.filter((t) => t !== tag) });
  };

  return (
    <div className="w-[26rem] border-l border-gray-200 bg-white flex flex-col overflow-hidden shadow-xl shrink-0">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-0.5">
              Contract Management
            </p>
            <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">
              {contract.title}
            </h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 ml-2 mt-0.5 shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        {(["versions", "notes", "tags"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-xs font-medium capitalize transition-colors flex items-center justify-center gap-1.5 ${
              tab === t
                ? "text-indigo-600 border-b-2 border-indigo-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t === "versions" && <History className="w-3.5 h-3.5" />}
            {t === "notes" && <StickyNote className="w-3.5 h-3.5" />}
            {t === "tags" && <Tag className="w-3.5 h-3.5" />}
            {t}
            {t === "versions" && (
              <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-700 text-xs flex items-center justify-center font-bold">
                {meta.versions.length}
              </span>
            )}
            {t === "tags" && meta.tags.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-gray-100 text-gray-600 text-xs flex items-center justify-center font-bold">
                {meta.tags.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5">
        {tab === "versions" && <VersionsTab versions={meta.versions} />}
        {tab === "notes" && (
          <NotesTab
            draft={notesDraft}
            saved={notesSaved}
            onChange={setNotesDraft}
            onSave={saveNotes}
          />
        )}
        {tab === "tags" && (
          <TagsTab
            tags={meta.tags}
            newTag={newTag}
            onNewTag={setNewTag}
            onAdd={() => addTagValue(newTag)}
            onAddSuggested={addTagValue}
            onRemove={removeTag}
          />
        )}
      </div>
    </div>
  );
}

// ─── Versions Tab ─────────────────────────────────────────────────────────────

function VersionsTab({ versions }: { versions: ContractVersion[] }) {
  const [expanded, setExpanded] = useState<number | null>(versions.length);

  return (
    <div>
      <p className="text-xs text-gray-500 mb-4">
        {versions.length} version{versions.length !== 1 ? "s" : ""} on record.
      </p>
      <div className="space-y-3">
        {[...versions].reverse().map((v) => {
          const isLatest = v.version === versions.length;
          return (
            <div
              key={v.version}
              className={`border rounded-xl overflow-hidden transition-all ${
                isLatest ? "border-indigo-200" : "border-gray-200"
              }`}
            >
              <button
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                onClick={() => setExpanded(expanded === v.version ? null : v.version)}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    isLatest ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-600"
                  }`}>
                    v{v.version}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-800">{v.label}</p>
                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      {new Date(v.createdAt).toLocaleDateString("en-US", {
                        month: "short", day: "numeric", year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {v.appliedSuggestions.length > 0 && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                      {v.appliedSuggestions.length} applied
                    </span>
                  )}
                  {isLatest && (
                    <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                      latest
                    </span>
                  )}
                  <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${
                    expanded === v.version ? "rotate-90" : ""
                  }`} />
                </div>
              </button>

              {expanded === v.version && (
                <div className="px-4 pb-4 border-t border-gray-100 bg-gray-50">
                  {v.appliedSuggestions.length > 0 && (
                    <div className="mt-3 mb-3">
                      <p className="text-xs font-semibold text-gray-600 mb-2">Applied suggestions:</p>
                      <div className="space-y-1.5">
                        {v.appliedSuggestions.map((sid) => (
                          <div key={sid} className="text-xs text-gray-600 flex items-center gap-1.5">
                            <Check className="w-3 h-3 text-green-500 shrink-0" />
                            <code className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-gray-700">{sid}</code>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="mt-3">
                    <p className="text-xs font-semibold text-gray-600 mb-1.5">Content preview:</p>
                    <pre className="text-xs text-gray-500 whitespace-pre-wrap font-mono bg-white border border-gray-200 rounded-lg p-3 max-h-48 overflow-auto leading-relaxed">
                      {v.content.slice(0, 500)}{v.content.length > 500 ? "\n\n…" : ""}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700 flex items-start gap-2">
        <GitBranch className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        <span>
          New versions are created automatically when you apply suggestions in the Review Dashboard.
        </span>
      </div>
    </div>
  );
}

// ─── Notes Tab ────────────────────────────────────────────────────────────────

function NotesTab({
  draft, saved, onChange, onSave,
}: {
  draft: string;
  saved: boolean;
  onChange: (v: string) => void;
  onSave: () => void;
}) {
  return (
    <div>
      <p className="text-xs text-gray-500 mb-3">
        Private notes visible only to your team. Not shared externally.
      </p>
      <textarea
        value={draft}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Add notes — negotiation status, key concerns, decisions made, follow-ups needed…"
        rows={10}
        className="w-full text-sm border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none leading-relaxed"
      />
      <button
        onClick={onSave}
        className={`mt-2 w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${
          saved
            ? "bg-green-100 text-green-700 border border-green-200"
            : "bg-indigo-600 text-white hover:bg-indigo-700"
        }`}
      >
        {saved ? "✓ Notes saved" : "Save Notes"}
      </button>
      {draft.length > 0 && !saved && (
        <p className="text-xs text-amber-600 mt-2 text-center">Unsaved changes</p>
      )}
    </div>
  );
}

// ─── Tags Tab ─────────────────────────────────────────────────────────────────

function TagsTab({
  tags, newTag, onNewTag, onAdd, onAddSuggested, onRemove,
}: {
  tags: string[];
  newTag: string;
  onNewTag: (v: string) => void;
  onAdd: () => void;
  onAddSuggested: (v: string) => void;
  onRemove: (tag: string) => void;
}) {
  return (
    <div>
      <p className="text-xs text-gray-500 mb-4">
        Tags help with search and filtering. Use lowercase, hyphen-separated words.
      </p>

      <div className="mb-5">
        <p className="text-xs font-semibold text-gray-600 mb-2">Current tags</p>
        <div className="flex flex-wrap gap-2 min-h-[2.5rem]">
          {tags.length === 0 && (
            <p className="text-xs text-gray-400 italic py-1">No tags yet.</p>
          )}
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full"
            >
              {tag}
              <button
                onClick={() => onRemove(tag)}
                className="hover:text-red-500 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-2 mb-5">
        <input
          type="text"
          value={newTag}
          onChange={(e) => onNewTag(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onAdd()}
          placeholder="e.g. high-priority"
          className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button
          onClick={onAdd}
          disabled={!newTag.trim()}
          className="px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40 transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-600 mb-2">Quick-add</p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_TAGS.filter((t) => !tags.includes(t)).map((t) => (
            <button
              key={t}
              onClick={() => onAddSuggested(t)}
              className="text-xs px-2.5 py-1 border border-dashed border-gray-300 text-gray-500 rounded-full hover:border-indigo-400 hover:text-indigo-600 transition-colors"
            >
              + {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
