"use client";

import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Shield, AlertTriangle, XCircle, HelpCircle } from "lucide-react";
import type { PlaybookPosition, PlaybookStatus } from "@/lib/playbook-data";

// ─── Traffic-light colour maps ────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  PlaybookStatus,
  { label: string; bg: string; text: string; border: string; Icon: any; dot: string }
> = {
  green: {
    label: "Within standard",
    bg: "bg-green-50",
    text: "text-green-800",
    border: "border-green-200",
    dot: "bg-green-500",
    Icon: Shield,
  },
  amber: {
    label: "Below standard",
    bg: "bg-amber-50",
    text: "text-amber-800",
    border: "border-amber-200",
    dot: "bg-amber-500",
    Icon: AlertTriangle,
  },
  red: {
    label: "Walk-away risk",
    bg: "bg-red-50",
    text: "text-red-800",
    border: "border-red-200",
    dot: "bg-red-500",
    Icon: XCircle,
  },
  unknown: {
    label: "No playbook match",
    bg: "bg-gray-50",
    text: "text-gray-600",
    border: "border-gray-200",
    dot: "bg-gray-400",
    Icon: HelpCircle,
  },
};

// ─── PlaybookBadge — compact pill with expandable detail ──────────────────────

export function PlaybookBadge({
  position,
  status,
}: {
  position: PlaybookPosition;
  status: PlaybookStatus;
}) {
  const [open, setOpen] = useState(false);
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.Icon;

  return (
    <div className={`rounded-xl border text-xs ${cfg.bg} ${cfg.border} overflow-hidden`}>
      {/* Header / toggle */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2 px-3 py-2 text-left"
      >
        <span className={`w-2 h-2 rounded-full shrink-0 ${cfg.dot}`} />
        <BookOpen className={`w-3.5 h-3.5 shrink-0 ${cfg.text}`} />
        <span className={`font-semibold ${cfg.text}`}>Firm Playbook</span>
        <span className={`${cfg.text} opacity-75 flex-1`}>— {cfg.label}</span>
        {open ? (
          <ChevronUp className={`w-3.5 h-3.5 ${cfg.text} shrink-0`} />
        ) : (
          <ChevronDown className={`w-3.5 h-3.5 ${cfg.text} shrink-0`} />
        )}
      </button>

      {/* Expanded detail */}
      {open && (
        <div className="px-3 pb-3 space-y-2 border-t border-current/10">
          <p className={`text-xs leading-relaxed pt-2 ${cfg.text} opacity-80`}>
            {position.rationale}
          </p>
          <div className="grid grid-cols-1 gap-1.5">
            <PositionRow
              color="green"
              label="Firm standard"
              value={position.firmStandard}
              active={status === "green"}
            />
            <PositionRow
              color="amber"
              label="Acceptable"
              value={position.acceptable}
              active={status === "amber"}
            />
            <PositionRow
              color="orange"
              label="Fallback"
              value={position.fallback}
              active={false}
            />
            <PositionRow
              color="red"
              label="Walk away"
              value={position.walkAway}
              active={status === "red"}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Practice area: {position.practiceArea}
          </p>
        </div>
      )}
    </div>
  );
}

function PositionRow({
  color, label, value, active,
}: {
  color: "green" | "amber" | "orange" | "red";
  label: string;
  value: string;
  active: boolean;
}) {
  const colorMap = {
    green: "bg-green-500",
    amber: "bg-amber-500",
    orange: "bg-orange-500",
    red: "bg-red-500",
  };

  return (
    <div className={`flex items-start gap-2 p-1.5 rounded-lg ${active ? "bg-white/60 border border-current/10" : ""}`}>
      <span className={`w-2 h-2 rounded-full shrink-0 mt-0.5 ${colorMap[color]}`} />
      <div className="min-w-0">
        <span className="font-semibold text-gray-700">{label}: </span>
        <span className="text-gray-600">{value}</span>
      </div>
    </div>
  );
}

// ─── PlaybookStatusDot — tiny inline indicator ────────────────────────────────

export function PlaybookStatusDot({ status }: { status: PlaybookStatus }) {
  if (status === "unknown") return null;
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      title={`Playbook: ${cfg.label}`}
      className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full border font-medium ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
