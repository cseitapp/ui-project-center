// Pure helpers for the sessions page. No Nuxt imports, so tests can load this file on its own.

export type SessionStatus = "A" | "R" | "E";

// The reasons the API writes in REVOKE_REASON, and the locale key for each
const REASONS: Record<string, string> = {
  "NEW LOGIN": "reasonNewLogin",
  LOGOUT: "reasonLogout",
  "RESET DEVICE": "reasonResetDevice",
  "PASSWORD CHANGED": "reasonPasswordChanged",
  "SESSION EXPIRED": "reasonExpired",
  "USER NOT FOUND": "reasonUserNotFound",
  "REFRESH TOKEN REUSE": "reasonTokenReuse",
  "SESSION LIMIT": "reasonSessionLimit",
};
// Reasons that carry the text someone typed after a prefix
const PREFIXES: [string, string][] = [
  ["ADMIN REVOKE:", "reasonAdmin"],
  ["SYSTEM CLOSED:", "reasonSystemClosed"],
];

// { key, note }: key is a locale key (or null when the reason is unknown), note is the
// text an admin typed, or the reason itself when there is no key for it
export const sessionReason = (reason: string | null | undefined) => {
  const r = (reason ?? "").trim();
  if (!r) return { key: null, note: "" };
  const prefix = PREFIXES.find(([p]) => r.toUpperCase().startsWith(p));
  if (prefix) return { key: prefix[1], note: r.slice(prefix[0].length).trim() };
  const key = REASONS[r.toUpperCase()];
  return key ? { key, note: "" } : { key: null, note: r };
};

// "Chrome · Windows" from a User-Agent, for the Session page. Not exact (browsers can claim
// anything), only enough to tell one device from another. "" when there is none.
const BROWSERS: [RegExp, string][] = [
  [/\bEdg(e|A|iOS)?\//, "Edge"],
  [/\b(OPR|Opera)\//, "Opera"],
  [/\bSamsungBrowser\//, "Samsung Internet"],
  [/\b(Firefox|FxiOS)\//, "Firefox"],
  [/\b(Chrome|CriOS)\//, "Chrome"],
  [/\bVersion\/[\d.]+.*Safari\//, "Safari"],
];
const SYSTEMS: [RegExp, string][] = [
  [/Windows NT/, "Windows"],
  [/Android/, "Android"],
  [/iPhone|iPad|iPod/, "iOS"],
  [/Mac OS X|Macintosh/, "macOS"],
  [/CrOS/, "ChromeOS"],
  [/Linux/, "Linux"],
];
export const deviceLabel = (ua: string | null | undefined) => {
  const s = (ua ?? "").trim();
  if (!s) return "";
  // Flutter / Dart apps (the CSE Community app) and other programs
  if (/^Dart\//.test(s)) return "App (Dart)";
  const browser = BROWSERS.find(([re]) => re.test(s))?.[1];
  const system = SYSTEMS.find(([re]) => re.test(s))?.[1];
  if (browser || system) return [browser, system].filter(Boolean).join(" · ");
  return s.split(/[\s(]/)[0]!.slice(0, 40);
};

// A refresh token used twice: someone may have copied it
export const isTokenReuse = (reason: string | null | undefined) =>
  (reason ?? "").trim().toUpperCase() == "REFRESH TOKEN REUSE";

// How many sessions of each status, for the chips
export const countByStatus = (list: { SESSION_STATUS: string }[]) => {
  const n = { all: list.length, A: 0, R: 0, E: 0 };
  for (const s of list) if (s.SESSION_STATUS in n) n[s.SESSION_STATUS as SessionStatus]++;
  return n;
};

// Tokens in the order they were handed out: each one follows its parent. Tokens whose
// parent is missing start a new run, oldest first.
export const tokenChain = <T extends { TOKEN_ID: number; PARENT_TOKEN_ID: number | null }>(tokens: T[]) => {
  const ids = new Set(tokens.map((t) => t.TOKEN_ID));
  const children = new Map<number, T[]>();
  const roots: T[] = [];
  for (const t of [...tokens].sort((a, b) => a.TOKEN_ID - b.TOKEN_ID)) {
    if (t.PARENT_TOKEN_ID != null && ids.has(t.PARENT_TOKEN_ID)) {
      children.set(t.PARENT_TOKEN_ID, [...(children.get(t.PARENT_TOKEN_ID) ?? []), t]);
    } else roots.push(t);
  }
  const out: T[] = [];
  const seen = new Set<number>();
  const walk = (t: T) => {
    if (seen.has(t.TOKEN_ID)) return;
    seen.add(t.TOKEN_ID);
    out.push(t);
    for (const c of children.get(t.TOKEN_ID) ?? []) walk(c);
  };
  roots.forEach(walk);
  return out;
};
