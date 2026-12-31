// Pure helpers for notification management. No Nuxt imports, so tests can load this file on its own.

// Same rules as INSERT_NOTIFICATION_TYPE / INSERT_NOTIFICATION_CODE
export const normCode = (v: string | null | undefined) => (v ?? "").trim().toUpperCase();
export const isTypeCode = (v: string) => /^[A-Z0-9_-]{1,100}$/.test(normCode(v));
// A group code goes into NOTIFICATION_SETTING.NOTI_TYPE as PUSH_<code> (20 characters)
export const isGroupCode = (v: string) => /^[A-Z0-9_-]{1,15}$/.test(normCode(v));
export const isChannelId = (v: string | null | undefined) => /^[A-Za-z0-9_.]{1,50}$/.test((v ?? "").trim());
export const isHexColor = (v: string | null | undefined) => /^#[0-9A-Fa-f]{6}$/.test((v ?? "").trim());

// Text on a colour: dark or white, whichever reads better (WCAG relative luminance)
export const textOn = (hex: string | null | undefined) => {
  if (!isHexColor(hex)) return "#1f2937";
  const ch = (i: number) => {
    const c = parseInt(hex!.trim().slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const l = 0.2126 * ch(1) + 0.7152 * ch(3) + 0.0722 * ch(5);
  return l > 0.4 ? "#1f2937" : "#ffffff";
};

// People who turned push off, per group code
export const pushOffByCode = (rows: { NOTI_CODE: string; ST_STATUS: string }[]) => {
  const n = new Map<string, number>();
  for (const r of rows) if (r.ST_STATUS == "I") n.set(normCode(r.NOTI_CODE), (n.get(normCode(r.NOTI_CODE)) ?? 0) + 1);
  return n;
};

// A person's switches: every active group, on unless a row says I
export const switchesOf = (
  codes: { NOTI_CODE: string; NOTI_STATUS: string | null }[],
  rows: { USER_NAME: string; NOTI_CODE: string; ST_STATUS: string }[],
  userName: string
) => {
  const off = new Set(
    rows
      .filter((r) => r.USER_NAME.toUpperCase() == userName.toUpperCase() && r.ST_STATUS == "I")
      .map((r) => normCode(r.NOTI_CODE))
  );
  return codes
    .filter((c) => (c.NOTI_STATUS ?? "A") == "A")
    .map((c) => ({ code: c.NOTI_CODE, on: !off.has(normCode(c.NOTI_CODE)) }));
};

// People with at least one group off, with the codes they turned off
export const peopleWithPushOff = <T extends { USER_NAME: string; NOTI_CODE: string; ST_STATUS: string }>(rows: T[]) => {
  const by = new Map<string, { first: T; codes: string[] }>();
  for (const r of rows) {
    if (r.ST_STATUS != "I") continue;
    const k = r.USER_NAME.toUpperCase();
    const e = by.get(k) ?? { first: r, codes: [] };
    e.codes.push(normCode(r.NOTI_CODE));
    by.set(k, e);
  }
  return [...by.values()].map((e) => ({ ...e.first, codes: e.codes.sort() }));
};

// The folder of type pictures, and a file's path in it
export const pictureFolder = (projectId: string) => "/" + projectId + "/NOTIFICATION_TYPE";
export const pictureUrl = (path: string | null | undefined) =>
  path ? "/api/file/download?path=" + encodeURIComponent(path) : "";

// ----- Email of a system -----
type EmailRow = { USER_NAME: string; EMAIL?: string | null; ST_STATUS: string; FULL_NAME_LA?: string | null; FULL_NAME_EN?: string | null };
export const emailOn = (r: { ST_STATUS: string }) => r.ST_STATUS == "A";
// Turned on but no address in VIEW_EMPLOYEES: nothing reaches them
export const emailMissing = (r: EmailRow) => emailOn(r) && !(r.EMAIL ?? "").trim();
export const emailCounts = (rows: EmailRow[]) => ({
  on: rows.filter(emailOn).length,
  off: rows.filter((r) => !emailOn(r)).length,
  missing: rows.filter(emailMissing).length,
});
// Receiving first, then off; by name inside each
export const sortEmailRows = <T extends EmailRow>(rows: T[]) =>
  [...rows].sort(
    (a, b) =>
      Number(emailOn(b)) - Number(emailOn(a)) ||
      (a.FULL_NAME_LA || a.USER_NAME).localeCompare(b.FULL_NAME_LA || b.USER_NAME)
  );
export const searchEmailRows = <T extends EmailRow>(rows: T[], q: string | null | undefined) => {
  const s = (q ?? "").trim().toLowerCase();
  if (!s) return rows;
  return rows.filter((r) =>
    [r.USER_NAME, r.EMAIL, r.FULL_NAME_LA, r.FULL_NAME_EN].some((v) => (v ?? "").toLowerCase().includes(s))
  );
};
// People of the system who don't get email yet (no row, or off), one entry each
export const notReceiving = <T extends { USER_NAME: string }>(people: T[], rows: EmailRow[]) => {
  const on = new Set(rows.filter(emailOn).map((r) => r.USER_NAME.toUpperCase()));
  const seen = new Set<string>();
  return people.filter((p) => {
    const k = p.USER_NAME.toUpperCase();
    if (on.has(k) || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};
// The user names for SET_USER_EMAIL: upper case, once each, at most 200
export const userNamesParam = (names: string[]) => [...new Set(names.map((n) => n.trim().toUpperCase()).filter(Boolean))].slice(0, 200).join(",");

// Base colours offered by the colour picker (base/color-field.vue), after the ones in use
export const BASE_COLORS = [
  "#2B6BA0",
  "#0059FF",
  "#08437D",
  "#0E9F6E",
  "#3F7D20",
  "#F87217",
  "#E3A008",
  "#C41E3A",
  "#9C27B0",
  "#5F6B7A",
];
