// What a change to roles, menus or the people of a system touched (TB_AUDIT_LOG, via GET_AUDIT_LOG).
// BEFORE: rows removed, and the old values of the fields that changed.
// AFTER: rows added, and the new values. Each row keeps KEY_ID and LABEL (its name);
// a row { MORE: n } counts rows that did not fit.
export type AuditEntity = "ROLE" | "MENU" | "ROLE_MENU" | "USER_ROLE" | "USER_MENU";
export type AuditAction = "INSERT" | "UPDATE" | "DELETE";
export type AuditRow = Record<string, string | number | null> & { KEY_ID?: string; LABEL?: string | null; MORE?: number };

export interface AuditLogModel {
  AUDIT_ID: number;
  PRO_ID: string;
  ENTITY: AuditEntity;
  ACTION: AuditAction;
  // What changed: the role (its menus), the person (their roles or menus), or the rows' names
  TARGET: string | null;
  BEFORE: AuditRow[];
  AFTER: AuditRow[];
  ACTION_BY: string | null;
  ACTION_BY_LA: string | null;
  ACTION_BY_EN: string | null;
  IP_ADDRESS: string | null;
  CREATED_AT: string;
}
