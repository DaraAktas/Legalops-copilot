"use client";

import { useState, useMemo, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import {
  Badge, Button, Card, StatusBadge, TabList, ProgressBar, SectionHeader,
} from "@/components/ui";
import { getMatter, getContract, TEAM_MEMBERS } from "@/lib/dummy-data";
import { auditLog } from "@/lib/audit-log";
import type { MatterTask, TeamMember, StaffingEstimate } from "@/lib/types";
import {
  ArrowLeft, Users, Clock, Briefcase, CheckCircle, Circle,
  AlertTriangle, TrendingUp, Calendar, Zap, Edit2, Check, X,
  UserPlus, Sparkles,
} from "lucide-react";
import { clsx } from "clsx";

type TabId = "overview" | "team" | "tasks" | "staffing";

// ─── Auto-task generation ────────────────────────────────────────────────────
// Generates one task per staffing breakdown row, assigning the best-fit
// team member by role. Returns new MatterTask[] (does not mutate state).

function generateTasksFromEstimate(
  matterId: string,
  estimate: StaffingEstimate,
  assignedTeam: string[],
): MatterTask[] {
  const now = new Date();
  const tasks: MatterTask[] = [];

  const roleTemplates: Record<string, string[]> = {
    Partner: [
      "Final legal review and negotiation strategy",
      "Client advisory call preparation",
      "Sign-off on redlined agreement",
    ],
    "Senior Associate": [
      "Primary redlining and clause analysis",
      "Risk assessment and issue memo",
      "Draft revisions to key clauses",
      "Counterparty negotiation correspondence",
    ],
    Associate: [
      "Legal research on governing law",
      "Clause-by-clause review and markup",
      "Regulatory compliance check",
      "Draft DPA / addendum",
    ],
    Paralegal: [
      "Document version management and filing",
      "Formatting and proofreading",
      "Organise correspondence and evidence bundle",
    ],
    Knowledge: [
      "Precedent search and market benchmarking",
      "Knowledge management update",
    ],
    Ops: [
      "Matter administration and billing setup",
      "Deadline monitoring and calendar entries",
    ],
  };

  estimate.breakdown.forEach((item, idx) => {
    // Pick title from template or use rationale as fallback
    const templates = roleTemplates[item.role] ?? [];
    const title = templates[idx % templates.length] ?? item.rationale;

    // Find first available assigned team member with matching role
    const assignedMember = TEAM_MEMBERS.find(
      (m) => assignedTeam.includes(m.id) && m.role === item.role
    );

    // Spread tasks across the next 2 weeks from now
    const dueDate = new Date(now);
    dueDate.setDate(now.getDate() + 5 + idx * 3);

    tasks.push({
      id: `auto-${matterId}-${idx}-${Date.now()}`,
      matterId,
      title,
      role: item.role,
      assignedTo: assignedMember?.id,
      estimatedHours: item.hours,
      dueDate: dueDate.toISOString().split("T")[0],
      status: "todo",
      priority: item.hours >= 4 ? "high" : item.hours >= 2 ? "medium" : "low",
    });
  });

  return tasks;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MatterDetailPage() {
  const { matterId } = useParams<{ matterId: string }>();
  const router = useRouter();
  const matter = getMatter(matterId);

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [tasks, setTasks] = useState<MatterTask[]>(matter?.tasks ?? []);
  const [assignedTeam, setAssignedTeam] = useState<string[]>(matter?.assignedTeam ?? []);
  const [overrideHours, setOverrideHours] = useState<Record<string, number>>({});
  const [tasksAccepted, setTasksAccepted] = useState(false);

  if (!matter) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64 text-gray-500">
          Matter not found.
        </div>
      </AppLayout>
    );
  }

  const contract = matter.contractId ? getContract(matter.contractId) : undefined;
  const estimate = matter.staffingEstimate;
  const daysLeft = Math.ceil(
    (new Date(matter.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  const isUrgent = daysLeft <= 7;
  const doneTasks = tasks.filter((t) => t.status === "done").length;
  const progress = tasks.length > 0 ? Math.round((doneTasks / tasks.length) * 100) : 0;
  const autoTaskCount = tasks.filter((t) => t.id.startsWith("auto-")).length;

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === "done" ? "todo" : "done" } : t
      )
    );
  }, []);

  const toggleTeamMember = useCallback((id: string) => {
    setAssignedTeam((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const handleAcceptStaffing = useCallback(() => {
    if (!estimate) return;

    // Apply any hour overrides
    const effectiveEstimate: StaffingEstimate = {
      ...estimate,
      breakdown: estimate.breakdown.map((b) => ({
        ...b,
        hours: overrideHours[b.role] ?? b.hours,
      })),
    };

    const generated = generateTasksFromEstimate(matter.id, effectiveEstimate, assignedTeam);

    // Merge: keep existing non-auto tasks + replace previous auto tasks
    setTasks((prev) => [
      ...prev.filter((t) => !t.id.startsWith("auto-")),
      ...generated,
    ]);
    setTasksAccepted(true);

    auditLog.record({
      agentName: "StaffingAgent",
      action: "auto_generate_tasks",
      matterId: matter.id,
      output: { taskCount: generated.length, overrides: overrideHours },
      isMock: true,
    });

    setActiveTab("tasks");
  }, [estimate, matter.id, assignedTeam, overrideHours]);

  const tabs = [
    { id: "overview" as TabId, label: "Overview" },
    { id: "team" as TabId, label: "Team", count: assignedTeam.length },
    {
      id: "tasks" as TabId,
      label: "Tasks",
      count: tasks.filter((t) => t.status !== "done").length,
    },
    { id: "staffing" as TabId, label: "Staffing Estimate" },
  ];

  return (
    <AppLayout>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-5 shrink-0">
        <button
          onClick={() => router.push("/matters")}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Matters
        </button>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <Badge variant={matter.type as any}>{matter.type}</Badge>
              <StatusBadge status={matter.status} />
              <Badge variant={matter.complexity === "high" ? "danger" : matter.complexity === "medium" ? "warning" : "success"}>
                {matter.complexity} complexity
              </Badge>
              {autoTaskCount > 0 && (
                <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 bg-violet-50 text-violet-700 border border-violet-200 rounded-full font-medium">
                  <Sparkles className="w-3 h-3" />
                  {autoTaskCount} AI tasks
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-gray-900">{matter.name}</h1>
            <p className="text-sm text-gray-500 mt-0.5">{matter.counterparty}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className={`text-right ${isUrgent ? "text-red-600" : "text-gray-600"}`}>
              <div className="text-sm font-semibold flex items-center gap-1.5 justify-end">
                {isUrgent && <AlertTriangle className="w-4 h-4" />}
                <Calendar className="w-4 h-4" />
                {new Date(matter.deadline).toLocaleDateString("en-US", {
                  month: "short", day: "numeric", year: "numeric",
                })}
              </div>
              <div className="text-xs">{daysLeft > 0 ? `${daysLeft} days left` : "Overdue"}</div>
            </div>
            {contract && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => router.push(`/review/${contract.id}`)}
              >
                View Contract
              </Button>
            )}
          </div>
        </div>

        {/* Progress */}
        <div className="mt-4 flex items-center gap-3">
          <span className="text-xs text-gray-500 shrink-0">Progress</span>
          <div className="flex-1">
            <ProgressBar
              value={progress}
              color={progress >= 80 ? "green" : progress >= 40 ? "indigo" : "amber"}
              showLabel
            />
          </div>
          <span className="text-xs text-gray-500 shrink-0">{doneTasks}/{tasks.length} done</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-8">
        <TabList tabs={tabs} active={activeTab} onChange={(id) => setActiveTab(id as TabId)} />
      </div>

      {/* Content */}
      <div className="px-8 py-6 overflow-y-auto">
        {activeTab === "overview" && (
          <OverviewTab matter={matter} estimate={estimate} daysLeft={daysLeft} tasks={tasks} />
        )}
        {activeTab === "team" && (
          <TeamTab
            allMembers={TEAM_MEMBERS}
            assignedIds={assignedTeam}
            onToggle={toggleTeamMember}
            tasks={tasks}
          />
        )}
        {activeTab === "tasks" && (
          <TasksTab
            tasks={tasks}
            onToggle={toggleTask}
            tasksAccepted={tasksAccepted}
          />
        )}
        {activeTab === "staffing" && estimate && (
          <StaffingTab
            estimate={estimate}
            overrideHours={overrideHours}
            onOverride={(role, hours) =>
              setOverrideHours((prev) => ({ ...prev, [role]: hours }))
            }
            onAccept={handleAcceptStaffing}
            accepted={tasksAccepted}
          />
        )}
      </div>
    </AppLayout>
  );
}

// ─── Overview Tab ─────────────────────────────────────────────────────────────

function OverviewTab({
  matter, estimate, daysLeft, tasks,
}: {
  matter: NonNullable<ReturnType<typeof getMatter>>;
  estimate: ReturnType<typeof getMatter>["staffingEstimate"];
  daysLeft: number;
  tasks: MatterTask[];
}) {
  const doneTasks = tasks.filter((t) => t.status === "done").length;

  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { icon: Clock, label: "Days Left", value: daysLeft > 0 ? `${daysLeft}d` : "Overdue", urgent: daysLeft <= 7 },
          { icon: TrendingUp, label: "Est. Hours", value: estimate ? `~${estimate.totalHours}h` : "—", urgent: false },
          { icon: Users, label: "Team Size", value: matter.assignedTeam.length, urgent: false },
          { icon: CheckCircle, label: "Tasks Done", value: `${doneTasks}/${tasks.length}`, urgent: false },
        ].map(({ icon: Icon, label, value, urgent }) => (
          <Card key={label} className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Icon className={`w-4 h-4 ${urgent ? "text-red-500" : "text-indigo-500"}`} />
              <span className="text-xs text-gray-500">{label}</span>
            </div>
            <div className={`text-2xl font-bold ${urgent ? "text-red-600" : "text-gray-900"}`}>
              {value}
            </div>
          </Card>
        ))}

        {estimate && (
          <Card className="col-span-2 lg:col-span-4 p-5">
            <p className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-indigo-600" />
              Complexity Analysis (Score: {estimate.complexityScore}/100)
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {estimate.complexityFactors.map((f) => (
                <span key={f} className="text-xs px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
                  {f}
                </span>
              ))}
            </div>
            <ProgressBar
              value={estimate.complexityScore}
              color={estimate.complexityScore >= 70 ? "red" : estimate.complexityScore >= 40 ? "amber" : "green"}
              showLabel
            />
          </Card>
        )}
      </div>
    </div>
  );
}

// ─── Team Tab ─────────────────────────────────────────────────────────────────

function TeamTab({
  allMembers, assignedIds, onToggle, tasks,
}: {
  allMembers: TeamMember[];
  assignedIds: string[];
  onToggle: (id: string) => void;
  tasks: MatterTask[];
}) {
  const getTaskCount = (memberId: string) =>
    tasks.filter((t) => t.assignedTo === memberId).length;

  return (
    <div className="max-w-2xl">
      <SectionHeader
        title="Team Assignment"
        subtitle="Select team members to assign to this matter."
      />
      <div className="space-y-3">
        {allMembers.map((member) => {
          const isAssigned = assignedIds.includes(member.id);
          const taskCount = getTaskCount(member.id);
          return (
            <Card
              key={member.id}
              hoverable
              onClick={() => onToggle(member.id)}
              className={clsx(
                "p-4 transition-all duration-150",
                isAssigned && "ring-2 ring-indigo-500 bg-indigo-50/30"
              )}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold text-sm shrink-0">
                  {member.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-gray-900">{member.name}</p>
                    <Badge variant="outline">{member.role}</Badge>
                  </div>
                  <div className="flex gap-3 mt-1 flex-wrap">
                    <span className="text-xs text-gray-500">{member.availability}% available</span>
                    <span className="text-xs text-gray-400">{member.currentMatters} active matters</span>
                    {taskCount > 0 && (
                      <span className="text-xs text-indigo-600 font-medium">
                        {taskCount} task{taskCount > 1 ? "s" : ""} assigned
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5">
                    <ProgressBar
                      value={member.availability}
                      color={member.availability >= 70 ? "green" : member.availability >= 40 ? "amber" : "red"}
                    />
                  </div>
                </div>
                <div className={clsx(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0",
                  isAssigned ? "border-indigo-600 bg-indigo-600" : "border-gray-300"
                )}>
                  {isAssigned && <CheckCircle className="w-4 h-4 text-white" />}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {assignedIds.length > 0 && (
        <div className="mt-5 p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
          <p className="text-sm font-semibold text-indigo-900 mb-0.5">
            {assignedIds.length} team member{assignedIds.length > 1 ? "s" : ""} assigned
          </p>
          <p className="text-xs text-indigo-700">
            Accept the staffing recommendation to auto-assign tasks by role.
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Tasks Tab ────────────────────────────────────────────────────────────────

function TasksTab({
  tasks, onToggle, tasksAccepted,
}: {
  tasks: MatterTask[];
  onToggle: (id: string) => void;
  tasksAccepted: boolean;
}) {
  const groups = [
    { status: "in_progress" as const, label: "In Progress" },
    { status: "todo" as const, label: "To Do" },
    { status: "done" as const, label: "Done" },
  ];

  const autoCount = tasks.filter((t) => t.id.startsWith("auto-")).length;

  return (
    <div className="max-w-2xl space-y-6">
      {tasksAccepted && autoCount > 0 && (
        <div className="flex items-center gap-3 bg-violet-50 border border-violet-200 rounded-xl px-4 py-3">
          <Sparkles className="w-4 h-4 text-violet-600 shrink-0" />
          <p className="text-sm text-violet-800">
            <span className="font-semibold">{autoCount} tasks auto-generated</span> from the staffing recommendation. Assign team members or edit as needed.
          </p>
        </div>
      )}

      {groups.map(({ status, label }) => {
        const groupTasks = tasks.filter((t) => t.status === status);
        if (groupTasks.length === 0) return null;
        return (
          <div key={status}>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-3">
              {label} · {groupTasks.length}
            </h3>
            <div className="space-y-2">
              {groupTasks.map((task) => (
                <TaskRow key={task.id} task={task} onToggle={onToggle} />
              ))}
            </div>
          </div>
        );
      })}

      {tasks.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Circle className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium">No tasks yet</p>
          <p className="text-xs mt-1">Accept the staffing recommendation to auto-generate a task checklist.</p>
        </div>
      )}
    </div>
  );
}

function TaskRow({ task, onToggle }: { task: MatterTask; onToggle: (id: string) => void }) {
  const member = TEAM_MEMBERS.find((m) => m.id === task.assignedTo);
  const isAuto = task.id.startsWith("auto-");
  const priorityColor = { high: "bg-red-500", medium: "bg-amber-500", low: "bg-gray-300" };

  return (
    <div
      onClick={() => onToggle(task.id)}
      className={clsx(
        "flex items-start gap-3 p-3.5 border rounded-xl cursor-pointer transition-all",
        task.status === "done"
          ? "border-gray-100 bg-gray-50 opacity-60"
          : "border-gray-200 bg-white hover:border-indigo-200 hover:bg-indigo-50/30"
      )}
    >
      <div className="mt-0.5 shrink-0">
        {task.status === "done" ? (
          <CheckCircle className="w-5 h-5 text-green-500" />
        ) : (
          <Circle className="w-5 h-5 text-gray-300" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className={clsx(
            "text-sm font-medium",
            task.status === "done" ? "line-through text-gray-400" : "text-gray-900"
          )}>
            {task.title}
          </p>
          {isAuto && (
            <span className="shrink-0 text-xs px-1.5 py-0.5 bg-violet-50 text-violet-600 border border-violet-200 rounded font-medium">
              AI
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          {member ? (
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <div className="w-4 h-4 rounded-full bg-indigo-400 flex items-center justify-center">
                <span className="text-white font-semibold" style={{ fontSize: "8px" }}>
                  {member.name[0]}
                </span>
              </div>
              {member.name}
            </span>
          ) : (
            <span className="text-xs text-amber-600 flex items-center gap-1">
              <UserPlus className="w-3 h-3" /> Unassigned ({task.role})
            </span>
          )}
          <span className="text-xs text-gray-400">{task.role}</span>
          <span className="text-xs text-gray-400 flex items-center gap-0.5">
            <Clock className="w-3 h-3" /> {task.estimatedHours}h
          </span>
          {task.dueDate && (
            <span className="text-xs text-gray-400 flex items-center gap-0.5">
              <Calendar className="w-3 h-3" />
              {new Date(task.dueDate).toLocaleDateString("en-US", {
                month: "short", day: "numeric",
              })}
            </span>
          )}
        </div>
      </div>
      <div
        className={clsx("w-1.5 h-1.5 rounded-full mt-2 shrink-0", priorityColor[task.priority])}
        title={`${task.priority} priority`}
      />
    </div>
  );
}

// ─── Staffing Tab ─────────────────────────────────────────────────────────────

function StaffingTab({
  estimate, overrideHours, onOverride, onAccept, accepted,
}: {
  estimate: NonNullable<ReturnType<typeof getMatter>["staffingEstimate"]>;
  overrideHours: Record<string, number>;
  onOverride: (role: string, hours: number) => void;
  onAccept: () => void;
  accepted: boolean;
}) {
  const [editingRole, setEditingRole] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");

  const confidenceColor = {
    high: "text-green-700 bg-green-50 border-green-200",
    medium: "text-amber-700 bg-amber-50 border-amber-200",
    low: "text-red-700 bg-red-50 border-red-200",
  };

  const effectiveTotal = estimate.breakdown.reduce(
    (sum, b) => sum + (overrideHours[b.role] ?? b.hours),
    0
  );

  const hasOverrides = Object.keys(overrideHours).length > 0;

  const startEdit = (role: string, currentHours: number) => {
    setEditingRole(role);
    setEditDraft(String(overrideHours[role] ?? currentHours));
  };

  const commitEdit = (role: string) => {
    const val = parseFloat(editDraft);
    if (!isNaN(val) && val > 0) onOverride(role, val);
    setEditingRole(null);
  };

  return (
    <div className="max-w-xl space-y-5">
      {/* Summary */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-gray-900">AI Staffing Recommendation</p>
            <p className="text-xs text-gray-500 mt-0.5">Rule-based estimate · pluggable with Claude API</p>
          </div>
          <div className={clsx(
            "text-xs font-semibold px-2.5 py-1 rounded-full border",
            confidenceColor[estimate.confidence]
          )}>
            {estimate.confidence} confidence
          </div>
        </div>

        <div className="text-center p-4 bg-indigo-50 rounded-xl mb-4">
          <div className="text-3xl font-bold text-indigo-700">
            {effectiveTotal}h
            {hasOverrides && (
              <span className="text-sm font-medium text-amber-600 ml-2">
                (adjusted from {estimate.totalHours}h)
              </span>
            )}
          </div>
          <div className="text-xs text-indigo-500 mt-0.5">Total estimated hours</div>
        </div>

        {/* Breakdown with override */}
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-semibold text-gray-600">Role breakdown</p>
            <p className="text-xs text-gray-400 flex items-center gap-1">
              <Edit2 className="w-3 h-3" /> Click hours to override
            </p>
          </div>
          {estimate.breakdown.map((item) => {
            const effectiveHours = overrideHours[item.role] ?? item.hours;
            const isEditing = editingRole === item.role;
            const isOverridden = overrideHours[item.role] !== undefined;

            return (
              <div key={item.role} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">
                      {item.count > 1 ? `${item.count}× ` : ""}{item.role}
                    </span>
                    {/* Editable hours */}
                    <div className="flex items-center gap-1.5">
                      {isEditing ? (
                        <>
                          <input
                            type="number"
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") commitEdit(item.role);
                              if (e.key === "Escape") setEditingRole(null);
                            }}
                            className="w-14 text-sm text-center border border-indigo-400 rounded-lg px-1 py-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            autoFocus
                          />
                          <button onClick={() => commitEdit(item.role)} className="text-green-600 hover:text-green-700">
                            <Check className="w-4 h-4" />
                          </button>
                          <button onClick={() => setEditingRole(null)} className="text-gray-400 hover:text-gray-600">
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => startEdit(item.role, item.hours)}
                          className={clsx(
                            "flex items-center gap-1 text-sm font-bold rounded-lg px-2 py-0.5 transition-colors group",
                            isOverridden
                              ? "text-amber-700 bg-amber-50 border border-amber-200"
                              : "text-indigo-700 hover:bg-indigo-50"
                          )}
                        >
                          {effectiveHours}h
                          <Edit2 className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{item.rationale}</p>
                  {isOverridden && (
                    <p className="text-xs text-amber-600 mt-0.5">
                      Overridden from {item.hours}h → {effectiveHours}h
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Complexity */}
      <Card className="p-5">
        <p className="text-sm font-semibold text-gray-900 mb-3">
          Complexity Score: {estimate.complexityScore}/100
        </p>
        <ProgressBar
          value={estimate.complexityScore}
          color={estimate.complexityScore >= 70 ? "red" : estimate.complexityScore >= 40 ? "amber" : "green"}
          showLabel
        />
        <div className="flex flex-wrap gap-2 mt-3">
          {estimate.complexityFactors.map((f) => (
            <span key={f} className="text-xs px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full">
              {f}
            </span>
          ))}
        </div>
      </Card>

      {/* Accept button */}
      {accepted ? (
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
          <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-green-800">Recommendation accepted</p>
            <p className="text-xs text-green-700">
              Tasks auto-generated and added to the Tasks tab.
              {hasOverrides && " Applied your hour overrides."}
            </p>
          </div>
        </div>
      ) : (
        <button
          onClick={onAccept}
          className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Zap className="w-4 h-4" />
          Accept Recommendation &amp; Auto-Generate Tasks
        </button>
      )}
    </div>
  );
}
