/**
 * AuditLog — append-only in-memory store for agent actions.
 *
 * Every agent call is recorded here for transparency / debugging.
 * In production: persist to a DB (Postgres, SQLite, etc.).
 *
 * Accessible from any component via the `useAuditLog` hook.
 */

export interface AuditEntry {
  id: string;
  agentName: string;
  action: string;
  contractId?: string;
  matterId?: string;
  userId?: string;
  output: unknown;
  isMock: boolean;
  timestamp: string;
}

class AuditLogStore {
  private entries: AuditEntry[] = [];
  private listeners: Array<(entries: AuditEntry[]) => void> = [];

  record(entry: Omit<AuditEntry, "id" | "timestamp">): AuditEntry {
    const full: AuditEntry = {
      ...entry,
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
    };
    this.entries = [full, ...this.entries]; // newest first
    this.notify();
    return full;
  }

  getAll(): AuditEntry[] {
    return this.entries;
  }

  getFor(contractId: string): AuditEntry[] {
    return this.entries.filter((e) => e.contractId === contractId);
  }

  clear(): void {
    this.entries = [];
    this.notify();
  }

  subscribe(fn: (entries: AuditEntry[]) => void): () => void {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.entries));
  }
}

/** Singleton — import this everywhere. */
export const auditLog = new AuditLogStore();
