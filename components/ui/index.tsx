"use client";

import { type ReactNode } from "react";
import { clsx } from "clsx";
import type { RiskLevel } from "@/lib/types";

// ─── Badge ────────────────────────────────────────────────────────────────────

const badgeVariants = {
  default: "bg-gray-100 text-gray-700",
  primary: "bg-indigo-100 text-indigo-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-red-100 text-red-700",
  outline: "border border-gray-300 text-gray-600",
  // Contract types
  NDA: "bg-purple-100 text-purple-700",
  MSA: "bg-blue-100 text-blue-700",
  SOW: "bg-orange-100 text-orange-700",
  SaaS: "bg-cyan-100 text-cyan-700",
  Employment: "bg-teal-100 text-teal-700",
  Lease: "bg-lime-100 text-lime-700",
  Partnership: "bg-pink-100 text-pink-700",
};

type BadgeVariant = keyof typeof badgeVariants;

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        badgeVariants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  const map: Record<RiskLevel, BadgeVariant> = {
    high: "danger",
    medium: "warning",
    low: "success",
  };
  const label: Record<RiskLevel, string> = {
    high: "High Risk",
    medium: "Medium Risk",
    low: "Low Risk",
  };
  return <Badge variant={map[level]}>{label[level]}</Badge>;
}

// ─── Button ───────────────────────────────────────────────────────────────────

const buttonVariants = {
  primary: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm",
  secondary: "bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 shadow-sm",
  danger: "bg-red-600 hover:bg-red-700 text-white shadow-sm",
  ghost: "hover:bg-gray-100 text-gray-700",
  success: "bg-green-600 hover:bg-green-700 text-white shadow-sm",
};

const buttonSizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  disabled,
  onClick,
  type = "button",
}: {
  children: ReactNode;
  variant?: keyof typeof buttonVariants;
  size?: keyof typeof buttonSizes;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed",
        buttonVariants[variant],
        buttonSizes[size],
        className
      )}
    >
      {children}
    </button>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────

export function Card({
  children,
  className,
  onClick,
  hoverable,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      className={clsx(
        "bg-white border border-gray-200 rounded-xl shadow-sm",
        hoverable && "cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all duration-200",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("px-6 py-4 border-b border-gray-100", className)}>
      {children}
    </div>
  );
}

export function CardBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={clsx("px-6 py-4", className)}>{children}</div>;
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────

export function ProgressBar({
  value,
  max = 100,
  color = "indigo",
  showLabel,
}: {
  value: number;
  max?: number;
  color?: "indigo" | "red" | "amber" | "green";
  showLabel?: boolean;
}) {
  const pct = Math.round((value / max) * 100);
  const colorMap = {
    indigo: "bg-indigo-500",
    red: "bg-red-500",
    amber: "bg-amber-500",
    green: "bg-green-500",
  };
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
        <div
          className={clsx("h-full rounded-full transition-all duration-500", colorMap[color])}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-gray-600 w-10 text-right">{pct}%</span>
      )}
    </div>
  );
}

// ─── Risk Score Ring ──────────────────────────────────────────────────────────

export function RiskScoreRing({ score }: { score: number }) {
  const color =
    score >= 70 ? "text-red-600" : score >= 40 ? "text-amber-500" : "text-green-600";
  const bgColor =
    score >= 70 ? "bg-red-50" : score >= 40 ? "bg-amber-50" : "bg-green-50";
  const level = score >= 70 ? "High" : score >= 40 ? "Medium" : "Low";

  return (
    <div className={clsx("rounded-full p-4 text-center", bgColor)}>
      <div className={clsx("text-3xl font-bold", color)}>{score}</div>
      <div className={clsx("text-xs font-medium", color)}>{level} Risk</div>
    </div>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

const statusConfig = {
  draft: { label: "Draft", variant: "outline" as BadgeVariant },
  active: { label: "Active", variant: "success" as BadgeVariant },
  expired: { label: "Expired", variant: "danger" as BadgeVariant },
  under_review: { label: "Under Review", variant: "warning" as BadgeVariant },
  executed: { label: "Executed", variant: "primary" as BadgeVariant },
  open: { label: "Open", variant: "outline" as BadgeVariant },
  in_progress: { label: "In Progress", variant: "primary" as BadgeVariant },
  review: { label: "Review", variant: "warning" as BadgeVariant },
  closed: { label: "Closed", variant: "default" as BadgeVariant },
};

export function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status as keyof typeof statusConfig] ?? {
    label: status,
    variant: "default" as BadgeVariant,
  };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

// ─── Loading Spinner ──────────────────────────────────────────────────────────

export function Spinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeMap = { sm: "w-4 h-4", md: "w-6 h-6", lg: "w-8 h-8" };
  return (
    <div
      className={clsx(
        "animate-spin rounded-full border-2 border-gray-300 border-t-indigo-600",
        sizeMap[size]
      )}
    />
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && <div className="mb-4 text-gray-400">{icon}</div>}
      <h3 className="text-base font-semibold text-gray-900 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-500 mb-4 max-w-sm">{description}</p>}
      {action}
    </div>
  );
}

// ─── Tab List ─────────────────────────────────────────────────────────────────

export function TabList({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string; count?: number }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex gap-1 border-b border-gray-200">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={clsx(
            "px-4 py-2.5 text-sm font-medium transition-colors duration-150 border-b-2 -mb-px",
            active === tab.id
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span
              className={clsx(
                "ml-1.5 text-xs px-1.5 py-0.5 rounded-full",
                active === tab.id
                  ? "bg-indigo-100 text-indigo-600"
                  : "bg-gray-100 text-gray-500"
              )}
            >
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
