// Pure helpers for the change history. No Nuxt imports, so tests can load this file on its own.
import type { AuditEntity, AuditLogModel, AuditRow } from "../types/audit";

export const AUDIT_ENTITIES: AuditEntity[] = ["ROLE", "MENU", "ROLE_MENU", "USER_ROLE", "USER_MENU"];

// Fields that name a row rather than describe it
const HIDDEN = new Set(["KEY_ID", "LABEL", "PRO_ID", "MORE"]);
// Fields the entry already names (the role of its menus, the person of their roles) or
// that another field says better (ROLE_ID next to ROLE_NAME_LA)
const CONTEXT: Record<string, string[]> = {
  ROLE_MENU: ["ROLE_ID", "ROLE_NAME_LA"],
  USER_ROLE: ["USER_NAME", "ROLE_ID"],
  USER_MENU: ["USER_NAME"],
};

export type AuditField = { field: string; before: unknown; after: unknown };
export type AuditChange = {
  kind: "added" | "removed" | "changed";
  key: string;
  label: string;
  fields: AuditField[];
};

const blank = (v: unknown) => v == null || v === "";
export const auditValue = (v: unknown) => (blank(v) ? "—" : String(v));
const rowsOf = (rows: AuditRow[] | null | undefined) => (Array.isArray(rows) ? rows : []).filter((r) => r && r.MORE == null);

// One entry per row touched: added, removed, or changed with its old and new values
export const auditChanges = (log: Pick<AuditLogModel, "BEFORE" | "AFTER"> & { ENTITY?: string }): AuditChange[] => {
  const hidden = new Set([...HIDDEN, ...(CONTEXT[log.ENTITY ?? ""] ?? [])]);
  const before = rowsOf(log.BEFORE);
  const after = rowsOf(log.AFTER);
  const key = (r: AuditRow) => String(r.KEY_ID ?? "");
  const was = new Map(before.map((r) => [key(r), r]));
  const now = new Map(after.map((r) => [key(r), r]));
  const fieldsOf = (r: AuditRow) => Object.keys(r).filter((f) => !hidden.has(f));
  const out: AuditChange[] = [];
  for (const [k, r] of now) {
    const old = was.get(k);
    if (old) {
      const fields = [...new Set([...fieldsOf(old), ...fieldsOf(r)])]
        .filter((f) => auditValue(old[f]) != auditValue(r[f]))
        .map((f) => ({ field: f, before: old[f], after: r[f] }));
      out.push({ kind: "changed", key: k, label: String(r.LABEL ?? old.LABEL ?? k), fields });
    } else {
      const fields = fieldsOf(r).filter((f) => !blank(r[f])).map((f) => ({ field: f, before: null, after: r[f] }));
      out.push({ kind: "added", key: k, label: String(r.LABEL ?? k), fields });
    }
  }
  for (const [k, r] of was) {
    if (now.has(k)) continue;
    const fields = fieldsOf(r).filter((f) => !blank(r[f])).map((f) => ({ field: f, before: r[f], after: null }));
    out.push({ kind: "removed", key: k, label: String(r.LABEL ?? k), fields });
  }
  return out;
};

// Rows left out of a long change (the API keeps each history row small)
export const auditMore = (log: Pick<AuditLogModel, "BEFORE" | "AFTER">) =>
  [...(log.BEFORE ?? []), ...(log.AFTER ?? [])].reduce((n, r) => n + (Number(r?.MORE) || 0), 0);


// One line of text for a change, for the CSV file: "+ Home; − Users; Admin: ROLE_ORDER 1 → 2"
export const auditSummary = (changes: AuditChange[], fieldName: (f: string) => string = (f) => f) =>
  changes
    .map((c) => {
      if (c.kind == "added") return "+ " + c.label;
      if (c.kind == "removed") return "− " + c.label;
      const parts = c.fields.map((f) => `${fieldName(f.field)} ${auditValue(f.before)} → ${auditValue(f.after)}`);
      return `${c.label}: ${parts.join(", ")}`;
    })
    .join("; ");

// Everything a search can match in one entry: who, what, and the names of the rows touched
export const auditSearchText = (log: AuditLogModel) =>
  [
    log.ACTION_BY,
    log.ACTION_BY_LA,
    log.ACTION_BY_EN,
    log.TARGET,
    ...[...(log.BEFORE ?? []), ...(log.AFTER ?? [])].map((r) => r?.LABEL),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
