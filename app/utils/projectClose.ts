// Pure helpers for closing a system. No Nuxt imports, so tests can load this file on its own.

const pad = (n: number) => String(n).padStart(2, "0");

// "2027-01-01T08:00" from a datetime-local field → "01-01-2027 08:00" for SET_PROJECT_CLOSE; "" when empty or not a time
export const reopenParam = (local: string | null | undefined) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local ?? "");
  return m ? `${m[3]}-${m[2]}-${m[1]} ${m[4]}:${m[5]}` : "";
};

// The earliest value a datetime-local field accepts: the next whole minute
export const minReopenLocal = (now: Date) => {
  const d = new Date(now.getTime() + 60_000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// A reopening time must be later than now (the database refuses it otherwise)
export const reopenOk = (local: string | null | undefined, now: Date) => {
  if (!local) return true;
  const t = new Date(local).getTime();
  return !Number.isNaN(t) && t > now.getTime();
};

export const isClosed = (p: { IS_CLOSED?: number | string | null } | null | undefined) => Number(p?.IS_CLOSED ?? 0) === 1;

export const CLOSE_REASON_MAX = 500;

// "01-01-2027 08:00" from GET_PROJECT_INFO → "2027-01-01T08:00" for a datetime-local field; "" otherwise
export const reopenLocal = (value: string | null | undefined) => {
  const m = /^(\d{2})-(\d{2})-(\d{4}) (\d{2}):(\d{2})/.exec(value ?? "");
  return m ? `${m[3]}-${m[2]}-${m[1]}T${m[4]}:${m[5]}` : "";
};
