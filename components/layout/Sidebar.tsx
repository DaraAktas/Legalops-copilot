"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import {
  Scale, FileText, FolderOpen, Users, Plus,
  Settings, ChevronRight, Briefcase, BarChart2, Calendar,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/library", icon: FolderOpen, label: "Contract Library" },
  { href: "/upload", icon: Plus, label: "New / Upload" },
  { href: "/matters", icon: Briefcase, label: "Matters" },
  { href: "/generate", icon: FileText, label: "Draft New" },
];

const INSIGHT_ITEMS = [
  { href: "/analytics", icon: BarChart2, label: "Portfolio Analytics" },
  { href: "/obligations", icon: Calendar, label: "Obligation Tracker" },
];

const BOTTOM_ITEMS = [
  { href: "/settings", icon: Settings, label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <aside className="fixed left-0 top-0 h-full w-[240px] bg-slate-900 flex flex-col z-20">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-800">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
          <Scale className="w-4 h-4 text-white" />
        </div>
        <div>
          <div className="text-sm font-bold text-white leading-tight">LegalOps</div>
          <div className="text-xs text-slate-400 leading-tight">Copilot</div>
        </div>
      </div>

      {/* Main nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <div className="px-2 mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Workspace
          </span>
        </div>
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 group",
              isActive(href)
                ? "bg-indigo-600 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="flex-1">{label}</span>
            {isActive(href) && (
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            )}
          </Link>
        ))}

        {/* Intelligence section */}
        <div className="px-2 mt-5 mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Intelligence
          </span>
        </div>
        {INSIGHT_ITEMS.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 group",
              isActive(href)
                ? "bg-indigo-600 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="flex-1">{label}</span>
            {isActive(href) && (
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            )}
          </Link>
        ))}
      </nav>

      {/* Bottom nav */}
      <div className="px-3 py-4 border-t border-slate-800 space-y-0.5">
        {BOTTOM_ITEMS.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors duration-150"
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </Link>
        ))}

        {/* User avatar */}
        <div className="flex items-center gap-3 px-3 py-2.5 mt-2">
          <div className="w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center">
            <span className="text-white text-xs font-semibold">SC</span>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-300">Sarah Chen</div>
            <div className="text-xs text-slate-500">Partner</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
