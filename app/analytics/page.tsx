"use client";

import { useMemo } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card } from "@/components/ui";
import { CONTRACTS, MATTERS, TEAM_MEMBERS, RISK_ITEMS, SUMMARIES } from "@/lib/dummy-data";
import {
  TrendingUp, FileText, AlertTriangle, Clock, DollarSign,
  Users, Briefcase, CheckCircle, Activity, Shield, BarChart2,
} from "lucide-react";

// ─── Analytics computations ───────────────────────────────────────────────────

function useAnalytics() {
  return useMemo(() => {
    // ── Contracts ──
    const totalContracts = CONTRACTS.length;
    const totalValue = CONTRACTS.reduce((s, c) => s + (c.value ?? 0), 0);
    const byType = CONTRACTS.reduce<Record<string, number>>((acc, c) => {
      acc[c.type] = (acc[c.type] ?? 0) + 1;
      return acc;
    }, {});
    const byStatus = CONTRACTS.reduce<Record<string, number>>((acc, c) => {
      acc[c.status] = (acc[c.status] ?? 0) + 1;
      return acc;
    }, {});

    // ── Expiry dates ──
    const today = new Date();
    const in30 = new Date(today); in30.setDate(today.getDate() + 30);
    const in60 = new Date(today); in60.setDate(today.getDate() + 60);
    const in90 = new Date(today); in90.setDate(today.getDate() + 90);

    const expiringContracts = CONTRACTS.filter((c) => {
      if (!c.expiryDate) return false;
      const exp = new Date(c.expiryDate);
      return exp >= today && exp <= in90;
    }).sort((a, b) => a.expiryDate!.localeCompare(b.expiryDate!));

    const expiring30 = expiringContracts.filter((c) => new Date(c.expiryDate!) <= in30).length;
    const expiring60 = expiringContracts.filter((c) => new Date(c.expiryDate!) <= in60).length;

    // ── Risk distribution ──
    const allRiskItems = Object.values(RISK_ITEMS).flat();
    const riskCounts = { high: 0, medium: 0, low: 0 };
    allRiskItems.forEach((r) => riskCounts[r.risk]++);
    const avgRiskScore = allRiskItems.length > 0
      ? Math.round(allRiskItems.reduce((s, r) => s + r.score, 0) / allRiskItems.length)
      : 0;
    const pendingRiskItems = allRiskItems.filter((r) => r.status === "pending").length;

    // ── Matters ──
    const mattersByStatus = MATTERS.reduce<Record<string, number>>((acc, m) => {
      acc[m.status] = (acc[m.status] ?? 0) + 1;
      return acc;
    }, {});
    const totalMatterValue = MATTERS.reduce((s, m) => s + (m.value ?? 0), 0);
    const urgentMatters = MATTERS.filter((m) => {
      const daysLeft = Math.ceil(
        (new Date(m.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );
      return daysLeft <= 7 && m.status !== "closed";
    }).length;

    // ── Team capacity ──
    const avgAvailability = Math.round(
      TEAM_MEMBERS.reduce((s, m) => s + m.availability, 0) / TEAM_MEMBERS.length
    );
    const teamByRole = TEAM_MEMBERS.reduce<Record<string, { count: number; avgAvail: number; totalAvail: number }>>((acc, m) => {
      if (!acc[m.role]) acc[m.role] = { count: 0, avgAvail: 0, totalAvail: 0 };
      acc[m.role].count++;
      acc[m.role].totalAvail += m.availability;
      acc[m.role].avgAvail = Math.round(acc[m.role].totalAvail / acc[m.role].count);
      return acc;
    }, {});

    // ── Counterparty exposure ──
    const counterpartyMap = CONTRACTS.reduce<Record<string, { value: number; count: number; maxRisk: number }>>((acc, c) => {
      if (!acc[c.counterparty]) acc[c.counterparty] = { value: 0, count: 0, maxRisk: 0 };
      acc[c.counterparty].count++;
      acc[c.counterparty].value += c.value ?? 0;
      const riskScore = Object.values(SUMMARIES).find(s => s.contractId === c.id)?.riskScore ?? 0;
      acc[c.counterparty].maxRisk = Math.max(acc[c.counterparty].maxRisk, riskScore);
      return acc;
    }, {});

    return {
      totalContracts, totalValue, byType, byStatus,
      expiringContracts, expiring30, expiring60,
      riskCounts, avgRiskScore, pendingRiskItems,
      mattersByStatus, totalMatterValue, urgentMatters,
      avgAvailability, teamByRole,
      counterpartyMap,
    };
  }, []);
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  const a = useAnalytics();

  return (
    <AppLayout>
      <div className="px-8 py-8 overflow-y-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-1">
            <BarChart2 className="w-5 h-5 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-900">Portfolio Intelligence</h1>
          </div>
          <p className="text-sm text-gray-500">
            Real-time overview of your contract portfolio, risk exposure, and team capacity.
          </p>
        </div>

        {/* ── KPI Strip ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <KpiCard
            icon={FileText}
            label="Total Contracts"
            value={a.totalContracts}
            sub={`${a.byStatus["active"] ?? 0} active`}
            color="indigo"
          />
          <KpiCard
            icon={DollarSign}
            label="Portfolio Value"
            value={`$${(a.totalValue / 1_000_000).toFixed(1)}M`}
            sub={`${a.totalContracts} contracts`}
            color="green"
          />
          <KpiCard
            icon={AlertTriangle}
            label="Avg Risk Score"
            value={a.avgRiskScore}
            sub={`${a.pendingRiskItems} items pending`}
            color="amber"
            urgent={a.avgRiskScore >= 60}
          />
          <KpiCard
            icon={Clock}
            label="Expiring ≤ 90d"
            value={a.expiringContracts.length}
            sub={`${a.expiring30} within 30 days`}
            color="red"
            urgent={a.expiring30 > 0}
          />
        </div>

        {/* ── Row 2: Charts ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Contract type distribution */}
          <Card className="p-5 lg:col-span-1">
            <SectionTitle icon={FileText} title="Contracts by Type" />
            <div className="space-y-2.5 mt-4">
              {Object.entries(a.byType)
                .sort((a, b) => b[1] - a[1])
                .map(([type, count]) => (
                  <HorizontalBar
                    key={type}
                    label={type}
                    value={count}
                    max={a.totalContracts}
                    color="indigo"
                    suffix={count === 1 ? "contract" : "contracts"}
                  />
                ))}
            </div>
          </Card>

          {/* Risk distribution */}
          <Card className="p-5 lg:col-span-1">
            <SectionTitle icon={Shield} title="Risk Distribution" />
            <div className="mt-4">
              <RiskDonut counts={a.riskCounts} />
              <div className="space-y-2.5 mt-4">
                {(["high", "medium", "low"] as const).map((level) => (
                  <HorizontalBar
                    key={level}
                    label={level.charAt(0).toUpperCase() + level.slice(1)}
                    value={a.riskCounts[level]}
                    max={Object.values(a.riskCounts).reduce((s, v) => s + v, 0)}
                    color={level === "high" ? "red" : level === "medium" ? "amber" : "green"}
                    suffix={`item${a.riskCounts[level] !== 1 ? "s" : ""}`}
                  />
                ))}
              </div>
            </div>
          </Card>

          {/* Matter pipeline */}
          <Card className="p-5 lg:col-span-1">
            <SectionTitle icon={Briefcase} title="Matter Pipeline" />
            <div className="mt-4 space-y-2.5">
              {(["open", "in_progress", "review", "closed"] as const).map((status) => {
                const count = a.mattersByStatus[status] ?? 0;
                const labels: Record<string, string> = {
                  open: "Open", in_progress: "In Progress",
                  review: "Under Review", closed: "Closed",
                };
                const colors: Record<string, "indigo" | "amber" | "blue" | "green"> = {
                  open: "indigo", in_progress: "amber",
                  review: "blue", closed: "green",
                };
                return (
                  <HorizontalBar
                    key={status}
                    label={labels[status]}
                    value={count}
                    max={MATTERS.length}
                    color={colors[status]}
                    suffix={`matter${count !== 1 ? "s" : ""}`}
                  />
                );
              })}
            </div>
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span>Total matter value</span>
              <span className="font-semibold text-gray-800">
                ${(a.totalMatterValue / 1_000_000).toFixed(1)}M
              </span>
            </div>
            {a.urgentMatters > 0 && (
              <div className="mt-2 flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span className="text-xs text-red-700 font-medium">
                  {a.urgentMatters} urgent matter{a.urgentMatters > 1 ? "s" : ""} deadline ≤ 7 days
                </span>
              </div>
            )}
          </Card>
        </div>

        {/* ── Row 3: Team + Counterparties ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Team capacity */}
          <Card className="p-5">
            <SectionTitle icon={Users} title="Team Capacity" />
            <p className="text-xs text-gray-500 mb-4 mt-1">
              Average availability: <span className="font-semibold text-gray-800">{a.avgAvailability}%</span>
            </p>
            <div className="space-y-3">
              {TEAM_MEMBERS.map((m) => (
                <div key={m.id} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-semibold shrink-0">
                    {m.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-medium text-gray-800 truncate">{m.name}</span>
                      <span className="text-xs text-gray-500 shrink-0 ml-2">{m.role}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            m.availability >= 70 ? "bg-green-500"
                            : m.availability >= 40 ? "bg-amber-500"
                            : "bg-red-500"
                          }`}
                          style={{ width: `${m.availability}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 shrink-0 w-8 text-right">
                        {m.availability}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Counterparty exposure */}
          <Card className="p-5">
            <SectionTitle icon={Activity} title="Counterparty Exposure" />
            <p className="text-xs text-gray-500 mb-4 mt-1">Ranked by contract value</p>
            <div className="space-y-3">
              {Object.entries(a.counterpartyMap)
                .sort((a, b) => b[1].value - a[1].value)
                .map(([name, data]) => (
                  <div key={name}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-gray-800 truncate pr-2">
                        {name}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        {data.value > 0 && (
                          <span className="text-xs text-gray-500">
                            ${(data.value / 1000).toFixed(0)}k
                          </span>
                        )}
                        <RiskPill score={data.maxRisk} />
                      </div>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-400 rounded-full"
                        style={{
                          width: `${Math.min(100, (data.value / (a.totalValue || 1)) * 100 * 3)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </Card>
        </div>

        {/* ── Row 4: Upcoming expirations ── */}
        {a.expiringContracts.length > 0 && (
          <Card className="p-5">
            <SectionTitle icon={Clock} title="Upcoming Contract Expirations" />
            <p className="text-xs text-gray-500 mb-4 mt-1">Contracts expiring within 90 days</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-gray-500 border-b border-gray-100">
                    <th className="text-left py-2 pr-4 font-semibold">Contract</th>
                    <th className="text-left py-2 pr-4 font-semibold">Type</th>
                    <th className="text-left py-2 pr-4 font-semibold">Counterparty</th>
                    <th className="text-left py-2 pr-4 font-semibold">Value</th>
                    <th className="text-left py-2 font-semibold">Expiry</th>
                  </tr>
                </thead>
                <tbody>
                  {a.expiringContracts.map((c) => {
                    const daysLeft = Math.ceil(
                      (new Date(c.expiryDate!).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                    );
                    return (
                      <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-2.5 pr-4">
                          <span className="font-medium text-gray-900 text-xs">{c.title}</span>
                        </td>
                        <td className="py-2.5 pr-4">
                          <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                            {c.type}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 text-xs text-gray-600">{c.counterparty}</td>
                        <td className="py-2.5 pr-4 text-xs text-gray-600">
                          {c.value ? `$${c.value.toLocaleString()}` : "—"}
                        </td>
                        <td className="py-2.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-600">
                              {new Date(c.expiryDate!).toLocaleDateString("en-US", {
                                month: "short", day: "numeric", year: "numeric",
                              })}
                            </span>
                            <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${
                              daysLeft <= 30
                                ? "bg-red-100 text-red-700"
                                : daysLeft <= 60
                                ? "bg-amber-100 text-amber-700"
                                : "bg-gray-100 text-gray-600"
                            }`}>
                              {daysLeft}d
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function KpiCard({
  icon: Icon, label, value, sub, color, urgent = false,
}: {
  icon: any; label: string; value: string | number;
  sub: string; color: "indigo" | "green" | "amber" | "red"; urgent?: boolean;
}) {
  const colorMap = {
    indigo: "text-indigo-600 bg-indigo-50",
    green: "text-green-600 bg-green-50",
    amber: "text-amber-600 bg-amber-50",
    red: "text-red-600 bg-red-50",
  };
  return (
    <Card className={`p-5 ${urgent ? "ring-2 ring-red-400" : ""}`}>
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-xs text-gray-500 font-medium">{label}</span>
      </div>
      <div className={`text-2xl font-bold ${urgent ? "text-red-600" : "text-gray-900"}`}>
        {value}
      </div>
      <div className="text-xs text-gray-400 mt-0.5">{sub}</div>
    </Card>
  );
}

function SectionTitle({ icon: Icon, title }: { icon: any; title: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="w-4 h-4 text-indigo-500" />
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
    </div>
  );
}

function HorizontalBar({
  label, value, max, color, suffix,
}: {
  label: string; value: number; max: number;
  color: "indigo" | "red" | "amber" | "green" | "blue"; suffix?: string;
}) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  const colorMap = {
    indigo: "bg-indigo-500",
    red: "bg-red-500",
    amber: "bg-amber-500",
    green: "bg-green-500",
    blue: "bg-blue-500",
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-gray-700 font-medium">{label}</span>
        <span className="text-xs text-gray-500">{value} {suffix}</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${colorMap[color]}`}
          style={{ width: `${Math.max(pct, value > 0 ? 4 : 0)}%` }}
        />
      </div>
    </div>
  );
}

function RiskDonut({ counts }: { counts: { high: number; medium: number; low: number } }) {
  const total = counts.high + counts.medium + counts.low;
  if (total === 0) return null;

  const highPct = Math.round((counts.high / total) * 100);
  const medPct = Math.round((counts.medium / total) * 100);
  const lowPct = 100 - highPct - medPct;

  return (
    <div className="flex items-center gap-4">
      {/* Simple segmented bar */}
      <div className="flex-1 h-4 rounded-full overflow-hidden flex">
        {highPct > 0 && (
          <div className="bg-red-500 h-full" style={{ width: `${highPct}%` }} title={`High: ${counts.high}`} />
        )}
        {medPct > 0 && (
          <div className="bg-amber-500 h-full" style={{ width: `${medPct}%` }} title={`Medium: ${counts.medium}`} />
        )}
        {lowPct > 0 && (
          <div className="bg-green-500 h-full" style={{ width: `${lowPct}%` }} title={`Low: ${counts.low}`} />
        )}
      </div>
      <div className="flex gap-3 shrink-0 text-xs">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500" /> {highPct}%
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-500" /> {medPct}%
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-500" /> {lowPct}%
        </span>
      </div>
    </div>
  );
}

function RiskPill({ score }: { score: number }) {
  if (score === 0) return null;
  const color = score >= 70 ? "bg-red-100 text-red-700" : score >= 40 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700";
  return (
    <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${color}`}>
      {score}
    </span>
  );
}
