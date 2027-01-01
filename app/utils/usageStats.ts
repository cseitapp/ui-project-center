// Pure helpers for the usage dashboard. No Nuxt imports, so tests can load this file on its own.
import type { UsageDay, UsageHour, UsageSystem } from "../types/usage";

export type UsageMetric = "ACTIVE_USERS" | "LOGIN_USERS" | "LOGINS";
export const USAGE_METRICS: UsageMetric[] = ["ACTIVE_USERS", "LOGIN_USERS", "LOGINS"];
export const IDLE_DAYS = 30;

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y!, m! - 1, d!);
};

// Every day of the period, oldest first, ending on the last day the API sent (its today).
// A missing day had no logins. Its ACTIVE_USERS is 0 after the first day that knows it,
// and null (not known) before.
export const fillDays = (rows: UsageDay[], days: number, today?: string): UsageDay[] => {
  const byDate = new Map(rows.map((r) => [r.USAGE_DATE, r]));
  const last = today ?? rows.reduce((m, r) => (r.USAGE_DATE > m ? r.USAGE_DATE : m), "") ?? "";
  if (!last) return [];
  const end = parse(last);
  const firstKnown = rows
    .filter((r) => r.ACTIVE_USERS != null)
    .reduce((m, r) => (m == "" || r.USAGE_DATE < m ? r.USAGE_DATE : m), "");
  const out: UsageDay[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end.getFullYear(), end.getMonth(), end.getDate() - i);
    const key = iso(d);
    const row = byDate.get(key);
    if (row) {
      out.push({ ...row, LOGINS: Number(row.LOGINS) || 0, LOGIN_USERS: Number(row.LOGIN_USERS) || 0 });
    } else {
      out.push({ USAGE_DATE: key, LOGINS: 0, LOGIN_USERS: 0, ACTIVE_USERS: firstKnown && key > firstKnown ? 0 : null });
    }
  }
  return out;
};

// A round top for the axis and its ticks: 0, step, 2·step ... max
export const niceScale = (value: number, count = 4) => {
  if (!(value > 0)) return { max: count, ticks: Array.from({ length: count + 1 }, (_, i) => i) };
  const raw = value / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw)!;
  const max = Math.ceil(value / step) * step;
  const ticks: number[] = [];
  for (let t = 0; t <= max + step / 2; t += step) ticks.push(Math.round(t * 100) / 100);
  return { max, ticks };
};

// 7 × 24 logins: grid[dow][hour], with the busiest cell
export const hourGrid = (hours: UsageHour[]) => {
  const grid = Array.from({ length: 7 }, () => Array(24).fill(0) as number[]);
  for (const h of hours) {
    const d = Number(h.DOW);
    const hr = Number(h.HOUR_OF_DAY);
    if (d >= 0 && d < 7 && hr >= 0 && hr < 24) grid[d]![hr]! += Number(h.LOGINS) || 0;
  }
  const max = Math.max(0, ...grid.flat());
  return { grid, max };
};

// 0..4: how dark a cell is (0 = none)
export const heatLevel = (value: number, max: number) => (value <= 0 || max <= 0 ? 0 : Math.min(4, Math.ceil((value / max) * 4)));

// The busiest hour of the week: { dow, hour, logins } or null
export const busiestHour = (hours: UsageHour[]) => {
  const { grid, max } = hourGrid(hours);
  if (max <= 0) return null;
  for (let d = 0; d < 7; d++) for (let h = 0; h < 24; h++) if (grid[d]![h] == max) return { dow: d, hour: h, logins: max };
  return null;
};

export const isIdle = (s: Pick<UsageSystem, "IDLE_DAYS" | "LAST_USED_AT">) =>
  s.LAST_USED_AT == null || s.IDLE_DAYS == null || Number(s.IDLE_DAYS) >= IDLE_DAYS;

// The headline numbers: logins in the period, and today's people (ACTIVE_USERS, or the people
// who logged in when not known)
export const usageTotals = (days: UsageDay[]) => {
  const today = days.at(-1);
  return {
    logins: days.reduce((n, d) => n + (Number(d.LOGINS) || 0), 0),
    activeToday: today ? (today.ACTIVE_USERS ?? today.LOGIN_USERS) : 0,
  };
};

// "2027-01-01" → "01-01" (short axis label) or "01-01-2027"
export const shortDate = (s: string) => s.slice(8, 10) + "-" + s.slice(5, 7);
export const longDate = (s: string) => s.slice(8, 10) + "-" + s.slice(5, 7) + "-" + s.slice(0, 4);

// The measure to start with: active people, unless most days do not know them yet
export const defaultMetric = (days: UsageDay[]): UsageMetric =>
  days.length > 0 && days.filter((d) => d.ACTIVE_USERS == null).length * 2 > days.length ? "LOGIN_USERS" : "ACTIVE_USERS";
