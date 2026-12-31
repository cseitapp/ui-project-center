// Pure helpers for branch managers. No Nuxt imports, so tests can load this file on its own.

// MN_TYPE of a branch manager in PROJECT_MANAGER; their branch is the one of their employee record
export const BRANCH_MANAGER = "B";

type BranchRow = { BR_CODE?: string | null; BR_NAME?: string | null; BR_NAME_EN?: string | null };
type ManagerRow = BranchRow & { USER_NAME: string; MN_TYPE: string; MN_STATUS?: string | null };

const isActiveBranchManager = (m: ManagerRow) => m.MN_TYPE == BRANCH_MANAGER && (m.MN_STATUS ?? "A") == "A";

export const isBranchManager = (managers: ManagerRow[], userName: string | null | undefined) =>
  !!userName &&
  managers.some((m) => isActiveBranchManager(m) && !!m.BR_CODE && m.USER_NAME.toUpperCase() == userName.toUpperCase());

// Branches that have people in the system but no active branch manager, most people first
export const branchesWithoutManager = (people: BranchRow[], managers: ManagerRow[]) => {
  const covered = new Set(managers.filter(isActiveBranchManager).map((m) => m.BR_CODE));
  const missing = new Map<string, BranchRow & { count: number }>();
  for (const p of people) {
    if (!p.BR_CODE || covered.has(p.BR_CODE)) continue;
    const entry = missing.get(p.BR_CODE) ?? { BR_CODE: p.BR_CODE, BR_NAME: p.BR_NAME, BR_NAME_EN: p.BR_NAME_EN, count: 0 };
    entry.count++;
    missing.set(p.BR_CODE, entry);
  }
  return [...missing.values()].sort((a, b) => b.count - a.count || String(a.BR_NAME).localeCompare(String(b.BR_NAME)));
};

type PersonRow = { USER_NAME: string; FULL_NAME_LA?: string | null; FULL_NAME_EN?: string | null; EMP_ID?: unknown };
export const searchPeople = <T extends PersonRow>(rows: T[], q: string | null | undefined) => {
  const s = (q ?? "").trim().toLowerCase();
  if (!s) return rows;
  return rows.filter((r) =>
    [r.USER_NAME, r.FULL_NAME_LA, r.FULL_NAME_EN, r.EMP_ID].some((v) => String(v ?? "").toLowerCase().includes(s))
  );
};

// Locked first, then by name
export const sortPeople = <T extends PersonRow & { IS_LOCK?: number }>(rows: T[]) =>
  [...rows].sort(
    (a, b) => (b.IS_LOCK ?? 0) - (a.IS_LOCK ?? 0) || String(a.FULL_NAME_LA ?? a.USER_NAME).localeCompare(String(b.FULL_NAME_LA ?? b.USER_NAME))
  );
