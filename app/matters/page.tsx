"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import { Badge, Button, Card, StatusBadge, SectionHeader } from "@/components/ui";
import { MATTERS, CONTRACTS, TEAM_MEMBERS } from "@/lib/dummy-data";
import type { Matter } from "@/lib/types";
import {
  Briefcase, Calendar, Users, TrendingUp, Clock,
  Plus, ArrowRight, AlertTriangle,
} from "lucide-react";

export default function MattersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const contractId = searchParams.get("contractId");
  const [filter, setFilter] = useState<string>("all");

  const filtered = MATTERS.filter((m) =>
    filter === "all" ? true : m.status === filter
  );

  const stats = {
    total: MATTERS.length,
    open: MATTERS.filter((m) => m.status === "open" || m.status === "in_progress").length,
    urgent: MATTERS.filter((m) => {
      const days = Math.ceil(
        (new Date(m.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );
      return days <= 7 && m.status !== "closed";
    }).length,
  };

  return (
    <AppLayout>
      <div className="px-8 py-8">
        <SectionHeader
          title="Matters"
          subtitle="Track legal work, team assignments, and deadlines."
          action={
            <Button onClick={() => {}}>
              <Plus className="w-4 h-4" /> New Matter
            </Button>
          }
        />

        {/* Linked contract notice */}
        {contractId && (
          <div className="flex items-center gap-3 bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 mb-6">
            <Briefcase className="w-4 h-4 text-indigo-600 shrink-0" />
            <p className="text-sm text-indigo-700">
              Creating matter for:{" "}
              <strong>{CONTRACTS.find((c) => c.id === contractId)?.title ?? contractId}</strong>
            </p>
            <button
              onClick={() => router.push(`/matter/m1`)}
              className="ml-auto text-xs font-medium text-indigo-600 bg-white border border-indigo-200 px-3 py-1 rounded-lg hover:bg-indigo-50 transition-colors"
            >
              Open Related Matter →
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { icon: Briefcase, label: "Total Matters", value: stats.total, color: "indigo" },
            { icon: TrendingUp, label: "Active", value: stats.open, color: "green" },
            { icon: AlertTriangle, label: "Urgent (≤7 days)", value: stats.urgent, color: "red" },
          ].map(({ icon: Icon, label, value, color }) => (
            <Card key={label} className="p-5">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-${color}-100`}>
                  <Icon className={`w-5 h-5 text-${color}-600`} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{value}</div>
                  <div className="text-xs text-gray-500">{label}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-6">
          {["all", "open", "in_progress", "review", "closed"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors capitalize ${
                filter === s
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {s === "all" ? "All" : s.replace("_", " ")}
            </button>
          ))}
        </div>

        {/* Matter cards */}
        <div className="space-y-4">
          {filtered.map((matter) => (
            <MatterCard
              key={matter.id}
              matter={matter}
              onClick={() => router.push(`/matter/${matter.id}`)}
            />
          ))}
        </div>
      </div>
    </AppLayout>
  );
}

function MatterCard({ matter, onClick }: { matter: Matter; onClick: () => void }) {
  const daysLeft = Math.ceil(
    (new Date(matter.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  const isUrgent = daysLeft <= 7;

  const assignedMembers = matter.assignedTeam
    .map((id) => TEAM_MEMBERS.find((t) => t.id === id))
    .filter(Boolean);

  const doneTasks = matter.tasks.filter((t) => t.status === "done").length;
  const progress = matter.tasks.length > 0 ? Math.round((doneTasks / matter.tasks.length) * 100) : 0;

  const totalEstimated = matter.staffingEstimate?.totalHours ?? 0;

  return (
    <Card hoverable onClick={onClick} className="p-5">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
          <Briefcase className="w-5 h-5 text-indigo-600" />
        </div>
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <Badge variant={matter.type as any}>{matter.type}</Badge>
            <StatusBadge status={matter.status} />
            <Badge variant={matter.complexity === "high" ? "danger" : matter.complexity === "medium" ? "warning" : "success"}>
              {matter.complexity} complexity
            </Badge>
          </div>
          <h3 className="font-semibold text-gray-900 text-base">{matter.name}</h3>
          <p className="text-sm text-gray-500 mb-3">{matter.counterparty}</p>

          {/* Metrics row */}
          <div className="flex flex-wrap gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span className={isUrgent ? "text-red-600 font-semibold" : ""}>
                Due {new Date(matter.deadline).toLocaleDateString("en-US", {
                  month: "short", day: "numeric",
                })}
                {isUrgent && ` (${daysLeft}d!)`}
              </span>
            </div>
            {totalEstimated > 0 && (
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                ~{totalEstimated}h estimated
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {assignedMembers.length} assigned
            </div>
            <div className="flex items-center gap-1.5">
              Tasks: {doneTasks}/{matter.tasks.length}
            </div>
          </div>

          {/* Progress bar */}
          {matter.tasks.length > 0 && (
            <div className="mt-3 flex items-center gap-2">
              <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                <div
                  className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-xs text-gray-400 w-8 text-right">{progress}%</span>
            </div>
          )}
        </div>

        {/* Team avatars + arrow */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="flex -space-x-2">
            {assignedMembers.slice(0, 3).map((m, i) => (
              <div
                key={m?.id ?? i}
                className="w-7 h-7 rounded-full bg-indigo-500 border-2 border-white flex items-center justify-center"
                title={m?.name}
              >
                <span className="text-white text-xs font-semibold">
                  {m?.name?.split(" ").map((n) => n[0]).join("") ?? "?"}
                </span>
              </div>
            ))}
          </div>
          <ArrowRight className="w-4 h-4 text-gray-400" />
        </div>
      </div>
    </Card>
  );
}
