"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import { Card, Badge, StatusBadge } from "@/components/ui";
import { CONTRACTS, SUMMARIES } from "@/lib/dummy-data";
import {
  Calendar, AlertTriangle, Clock, CheckCircle, ArrowRight,
  Filter, Bell, Building2,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type ObligationType =
  | "expiry"
  | "renewal-deadline"
  | "critical-date"
  | "notice-period"
  | "review";

interface ObligationItem {
  id: string;
  contractId: string;
  contractTitle: string;
  counterparty: string;
  contractType: string;
  type: ObligationType;
  label: string;
  date: string;       // ISO date string
  daysUntil: number;
  urgency: "overdue" | "critical" | "soon" | "upcoming";
  notes?: string;
}

type FilterPeriod = "all" | "overdue" | "30" | "60" | "90";

// ─── Build obligations from all contracts ────────────────────────────────────

function buildObligations(): ObligationItem[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const items: ObligationItem[] = [];

  CONTRACTS.forEach((c) => {
    // 1. Contract expiry
    if (c.expiryDate) {
      const date = new Date(c.expiryDate);
      const daysUntil = Math.ceil((date.getTime() - today.getTime()) / 86_400_000);
      items.push({
        id: `${c.id}-expiry`,
        contractId: c.id,
        contractTitle: c.title,
        counterparty: c.counterparty,
        contractType: c.type,
        type: "expiry",
        label: "Contract expiry",
        date: c.expiryDate,
        daysUntil,
        urgency: daysUntil < 0 ? "overdue" : daysUntil <= 14 ? "critical" : daysUntil <= 30 ? "soon" : "upcoming",
        notes: "Contract will expire. Initiate renewal discussions or wind-down.",
      });

      // 2. Renewal notice deadline (90 days before expiry)
      const noticeDue = new Date(date);
      noticeDue.setDate(date.getDate() - 90);
      const noticeDaysUntil = Math.ceil((noticeDue.getTime() - today.getTime()) / 86_400_000);
      if (noticeDaysUntil >= -30) {
        items.push({
          id: `${c.id}-notice`,
          contractId: c.id,
          contractTitle: c.title,
          counterparty: c.counterparty,
          contractType: c.type,
          type: "renewal-deadline",
          label: "Renewal decision deadline",
          date: noticeDue.toISOString().split("T")[0],
          daysUntil: noticeDaysUntil,
          urgency: noticeDaysUntil < 0 ? "overdue" : noticeDaysUntil <= 7 ? "critical" : noticeDaysUntil <= 30 ? "soon" : "upcoming",
          notes: "Must notify counterparty of renewal/non-renewal intention 90 days before expiry.",
        });
      }
    }

    // 3. Critical dates from summary
    const summary = SUMMARIES[c.id];
    if (summary?.criticalDates) {
      summary.criticalDates.forEach((cd, idx) => {
        // Parse rough date strings like "Jan 15, 2024"
        let dateStr: string;
        try {
          const parsed = new Date(cd.date);
          if (isNaN(parsed.getTime())) return;
          dateStr = parsed.toISOString().split("T")[0];
          const daysUntil = Math.ceil((parsed.getTime() - today.getTime()) / 86_400_000);
          if (daysUntil < -180) return; // skip ancient dates
          items.push({
            id: `${c.id}-crit-${idx}`,
            contractId: c.id,
            contractTitle: c.title,
            counterparty: c.counterparty,
            contractType: c.type,
            type: "critical-date",
            label: cd.label,
            date: dateStr,
            daysUntil,
            urgency: daysUntil < 0 ? "overdue" : daysUntil <= 7 ? "critical" : daysUntil <= 30 ? "soon" : "upcoming",
          });
        } catch {
          // skip unparseable dates
        }
      });
    }
  });

  // Deduplicate by id and sort by date
  const seen = new Set<string>();
  return items
    .filter((i) => {
      if (seen.has(i.id)) return false;
      seen.add(i.id);
      return true;
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ObligationsPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterPeriod>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const allObligations = useMemo(buildObligations, []);

  const filtered = useMemo(() => {
    return allObligations.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (filter === "overdue") return item.daysUntil < 0;
      if (filter === "30") return item.daysUntil >= 0 && item.daysUntil <= 30;
      if (filter === "60") return item.daysUntil >= 0 && item.daysUntil <= 60;
      if (filter === "90") return item.daysUntil >= 0 && item.daysUntil <= 90;
      return true;
    });
  }, [allObligations, filter, typeFilter]);

  const overdue = allObligations.filter((i) => i.daysUntil < 0).length;
  const critical = allObligations.filter((i) => i.urgency === "critical").length;
  const upcoming30 = allObligations.filter((i) => i.daysUntil >= 0 && i.daysUntil <= 30).length;

  // Group by month
  const grouped = useMemo(() => {
    const groups: Record<string, ObligationItem[]> = {};
    filtered.forEach((item) => {
      const date = new Date(item.date);
      const key = item.daysUntil < 0
        ? "Overdue"
        : date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return groups;
  }, [filtered]);

  return (
    <AppLayout>
      <div className="px-8 py-8 overflow-y-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-5 h-5 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-900">Obligation Tracker</h1>
          </div>
          <p className="text-sm text-gray-500">
            Key dates, deadlines, and obligations extracted from all contracts.
          </p>
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <button
            onClick={() => setFilter("overdue")}
            className={`rounded-xl border p-4 text-left transition-all ${
              filter === "overdue"
                ? "border-red-500 bg-red-50 ring-2 ring-red-400"
                : "border-red-200 bg-red-50 hover:ring-1 hover:ring-red-300"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span className="text-xs font-semibold text-red-700">Overdue</span>
            </div>
            <div className="text-2xl font-bold text-red-700">{overdue}</div>
          </button>
          <button
            onClick={() => setFilter("30")}
            className={`rounded-xl border p-4 text-left transition-all ${
              filter === "30"
                ? "border-amber-500 bg-amber-50 ring-2 ring-amber-400"
                : "border-amber-200 bg-amber-50 hover:ring-1 hover:ring-amber-300"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-amber-700" />
              <span className="text-xs font-semibold text-amber-700">Due in 30 days</span>
            </div>
            <div className="text-2xl font-bold text-amber-700">{upcoming30}</div>
          </button>
          <button
            onClick={() => setFilter("all")}
            className={`rounded-xl border p-4 text-left transition-all ${
              filter === "all"
                ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-400"
                : "border-gray-200 bg-white hover:ring-1 hover:ring-gray-300"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-semibold text-gray-700">Total tracked</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{allObligations.length}</div>
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Filter className="w-3.5 h-3.5" /> Period:
          </div>
          {(["all", "overdue", "30", "60", "90"] as FilterPeriod[]).map((p) => (
            <button
              key={p}
              onClick={() => setFilter(p)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filter === p
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {p === "all" ? "All" : p === "overdue" ? "Overdue" : `≤ ${p} days`}
            </button>
          ))}
          <div className="ml-4 flex items-center gap-1.5 text-xs text-gray-500">
            Type:
          </div>
          {(["all", "expiry", "renewal-deadline", "critical-date"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                typeFilter === t
                  ? "bg-gray-800 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {t === "all" ? "All types"
               : t === "expiry" ? "Contract expiry"
               : t === "renewal-deadline" ? "Renewal notice"
               : "Critical dates"}
            </button>
          ))}
        </div>

        {/* Timeline */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No obligations found for this filter</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(grouped).map(([month, items]) => (
              <div key={month}>
                {/* Month header */}
                <div className="flex items-center gap-3 mb-4">
                  <h2 className={`text-sm font-bold ${
                    month === "Overdue" ? "text-red-700" : "text-gray-800"
                  }`}>
                    {month}
                  </h2>
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-xs text-gray-400">{items.length} item{items.length !== 1 ? "s" : ""}</span>
                </div>

                {/* Items */}
                <div className="space-y-3">
                  {items.map((item) => (
                    <ObligationRow
                      key={item.id}
                      item={item}
                      onOpen={() => router.push(`/review/${item.contractId}`)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

// ─── ObligationRow ────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<ObligationType, { label: string; color: string; icon: any }> = {
  "expiry":            { label: "Expiry", color: "bg-red-100 text-red-700 border-red-200", icon: AlertTriangle },
  "renewal-deadline":  { label: "Renewal Notice", color: "bg-amber-100 text-amber-700 border-amber-200", icon: Bell },
  "critical-date":     { label: "Critical Date", color: "bg-indigo-100 text-indigo-700 border-indigo-200", icon: Calendar },
  "notice-period":     { label: "Notice Period", color: "bg-purple-100 text-purple-700 border-purple-200", icon: Clock },
  "review":            { label: "Review Due", color: "bg-blue-100 text-blue-700 border-blue-200", icon: CheckCircle },
};

const URGENCY_LEFT: Record<string, string> = {
  overdue: "border-l-4 border-l-red-500",
  critical: "border-l-4 border-l-amber-500",
  soon: "border-l-4 border-l-yellow-400",
  upcoming: "border-l-4 border-l-gray-200",
};

function ObligationRow({
  item, onOpen,
}: {
  item: ObligationItem;
  onOpen: () => void;
}) {
  const tc = TYPE_CONFIG[item.type];
  const Icon = tc.icon;

  return (
    <div
      className={`bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-sm transition-shadow ${URGENCY_LEFT[item.urgency]}`}
    >
      <div className="flex items-start gap-4 p-4">
        {/* Date column */}
        <div className="shrink-0 w-16 text-center">
          <div className="text-xs text-gray-400 leading-tight">
            {new Date(item.date).toLocaleDateString("en-US", { month: "short" })}
          </div>
          <div className="text-2xl font-bold text-gray-900 leading-tight">
            {new Date(item.date).getDate()}
          </div>
          <div className="text-xs text-gray-400">
            {new Date(item.date).getFullYear()}
          </div>
        </div>

        {/* Divider */}
        <div className="w-px self-stretch bg-gray-100 shrink-0" />

        {/* Main content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium ${tc.color}`}>
                  <Icon className="w-3 h-3" />
                  {tc.label}
                </span>
                <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">
                  {item.contractType}
                </span>
              </div>
              <p className="text-sm font-semibold text-gray-900">{item.label}</p>
              <p className="text-xs text-gray-500 truncate mt-0.5">{item.contractTitle}</p>
              <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-0.5">
                <Building2 className="w-3 h-3" />
                {item.counterparty}
              </div>
              {item.notes && (
                <p className="text-xs text-gray-500 mt-1.5 italic">{item.notes}</p>
              )}
            </div>

            <div className="flex flex-col items-end gap-2 shrink-0">
              <DaysChip daysUntil={item.daysUntil} urgency={item.urgency} />
              <button
                onClick={onOpen}
                className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Open <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DaysChip({ daysUntil, urgency }: { daysUntil: number; urgency: string }) {
  const styles = {
    overdue: "bg-red-100 text-red-800 border border-red-200",
    critical: "bg-amber-100 text-amber-800 border border-amber-200",
    soon: "bg-yellow-100 text-yellow-800 border border-yellow-200",
    upcoming: "bg-gray-100 text-gray-600 border border-gray-200",
  };
  const label = daysUntil < 0
    ? `${Math.abs(daysUntil)}d overdue`
    : daysUntil === 0
    ? "Today"
    : `${daysUntil}d left`;
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${styles[urgency as keyof typeof styles] ?? styles.upcoming}`}>
      {label}
    </span>
  );
}
