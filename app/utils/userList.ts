// Pure helpers for the system users page: login status, pasted ID lists and CSV export.
// No Nuxt imports, so tests can load this file on its own.

// "DD-MM-YYYY HH:mm:ss" → ms since 1970; 0 when empty or unreadable
export const loginTime = (v: string | null | undefined) => {
  const m = /^(\d{1,2})-(\d{1,2})-(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec(v ?? "");
  return m ? new Date(+m[3]!, +m[2]! - 1, +m[1]!, +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0)).getTime() : 0;
};

export type UserStatus = "all" | "never" | "noDevice" | "idle";
export const IDLE_DAYS = 30;

// never: has not logged in; noDevice: no device registered; idle: last login over 30 days ago
export const matchesStatus = (
  u: { LAST_LOGIN?: string | null; DEVICE_CODE?: unknown },
  status: UserStatus,
  now = Date.now()
) => {
  if (status == "all") return true;
  if (status == "never") return !loginTime(u.LAST_LOGIN);
  if (status == "noDevice") return !u.DEVICE_CODE;
  const t = loginTime(u.LAST_LOGIN);
  return t > 0 && now - t > IDLE_DAYS * 24 * 60 * 60 * 1000;
};

// Employee IDs pasted with commas, spaces, semicolons or new lines: upper case, no repeats
export const parseUserIds = (text: string | null | undefined) => [
  ...new Set(
    (text ?? "")
      .split(/[\s,;]+/)
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean)
  ),
];

// One CSV field: quoted when it holds a comma, quote or line break; formula starts are defused
const field = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

// CSV text with a BOM so Excel reads Lao as UTF-8
export const toCsv = (head: string[], rows: unknown[][]) =>
  "\uFEFF" + [head, ...rows].map((r) => r.map(field).join(",")).join("\r\n") + "\r\n";
