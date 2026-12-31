// Pure helpers for the systems list. No Nuxt imports, so tests can load this file on its own.

type Sys = { PRO_ID: string; PRO_NAME_LA?: string | null; PRO_NAME_EN?: string | null; PRO_STATUS?: string | null; PRO_TYPE?: string | null; GROUP_ID?: number | null };

export type ProjectFilter = {
  q?: string | null;
  status?: string | null;
  type?: string | null;
  group?: number | null;
  // only these systems (the ones I manage); null = all
  only?: Set<string> | null;
};

// Does a system pass the filters? `skip` leaves one filter out (to count the chips of that filter)
export const matchesProject = (p: Sys, f: ProjectFilter, skip?: keyof ProjectFilter) => {
  if (skip != "status" && f.status && p.PRO_STATUS != f.status) return false;
  if (skip != "type" && f.type && p.PRO_TYPE != f.type) return false;
  if (skip != "group" && f.group != null && p.GROUP_ID != f.group) return false;
  if (skip != "only" && f.only && !f.only.has(p.PRO_ID)) return false;
  const q = skip == "q" ? "" : (f.q ?? "").trim().toLowerCase();
  if (!q) return true;
  return [p.PRO_NAME_LA, p.PRO_NAME_EN, p.PRO_ID].some((v) => (v ?? "").toLowerCase().includes(q));
};

// How many systems of each status pass the other filters
export const countStatuses = (list: Sys[], f: ProjectFilter) => {
  const n: Record<string, number> = { all: 0 };
  for (const p of list) {
    if (!matchesProject(p, f, "status")) continue;
    n.all = (n.all ?? 0) + 1;
    const st = p.PRO_STATUS ?? "";
    n[st] = (n[st] ?? 0) + 1;
  }
  return n;
};

// Systems where this person is an active manager
export const managedBy = (managers: { PRO_ID: string; USER_NAME?: string | null; MN_STATUS?: string | null }[], userName: string | null | undefined) => {
  const me = (userName ?? "").toUpperCase();
  return new Set(
    managers.filter((m) => me && (m.USER_NAME ?? "").toUpperCase() == me && (m.MN_STATUS ?? "A") == "A").map((m) => m.PRO_ID)
  );
};

// Filters kept in the URL; anything unknown is dropped
export const filterFromQuery = (query: Record<string, any>, statuses: string[], types: string[]) => ({
  q: typeof query.q == "string" ? query.q : "",
  status: statuses.includes(query.status) ? String(query.status) : null,
  type: types.includes(query.type) ? String(query.type) : null,
  group: query.group != null && query.group !== "" && !isNaN(Number(query.group)) ? Number(query.group) : null,
  mine: query.mine == "1",
  view: query.view == "group" ? "group" : "table",
});
export const filterToQuery = (f: { q: string; status: string | null; type: string | null; group: number | null; mine: boolean; view: string }) => {
  const out: Record<string, string> = {};
  if (f.q.trim()) out.q = f.q.trim();
  if (f.status) out.status = f.status;
  if (f.type) out.type = f.type;
  if (f.group != null) out.group = String(f.group);
  if (f.mine) out.mine = "1";
  if (f.view == "group") out.view = "group";
  return out;
};

// Deleting is allowed once the system has no roles and no menus (the database refuses otherwise)
export const deleteBlockers = (s: { ROLE_COUNT?: number; MENU_COUNT?: number } | null | undefined) => ({
  roles: Number(s?.ROLE_COUNT ?? 0),
  menus: Number(s?.MENU_COUNT ?? 0),
  blocked: Number(s?.ROLE_COUNT ?? 0) > 0 || Number(s?.MENU_COUNT ?? 0) > 0,
});
