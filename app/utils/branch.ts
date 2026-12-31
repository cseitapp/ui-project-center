// Pure helpers for branch managers. No Nuxt imports, so tests can load this file on its own.

// MN_TYPE of a branch manager in PROJECT_MANAGER; their branch is the one of their employee record
export const BRANCH_MANAGER = "B";
// An assistant (S) resets the people of every branch of their system
export const ASSISTANT = "S";

type BranchRow = { BR_CODE?: string | null; BR_NAME?: string | null; BR_NAME_EN?: string | null };
type ManagerRow = BranchRow & { USER_NAME: string; MN_TYPE: string; MN_STATUS?: string | null };

const isActiveBranchManager = (m: ManagerRow) => m.MN_TYPE == BRANCH_MANAGER && (m.MN_STATUS ?? "A") == "A";

// May reset people somewhere: an active branch manager with a branch, or an active assistant
export const isBranchManager = (managers: ManagerRow[], userName: string | null | undefined) =>
  !!userName &&
  managers.some(
    (m) =>
      m.USER_NAME.toUpperCase() == userName.toUpperCase() &&
      (m.MN_STATUS ?? "A") == "A" &&
      ((m.MN_TYPE == BRANCH_MANAGER && !!m.BR_CODE) || m.MN_TYPE == ASSISTANT)
  );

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

// Who of the selected people a bulk action applies to, and who is skipped:
// a device reset needs a device and is never for oneself, unlock needs a locked account
// (UNLOCK_USER_LOGIN flips the lock)
export type BulkKind = "device" | "unlock" | "password";
export const bulkPlan = <T extends { HAS_DEVICE?: boolean; IS_LOCK?: number; IS_SELF?: boolean }>(selected: T[], kind: BulkKind) => {
  const can = (u: T) => (kind == "device" ? !!u.HAS_DEVICE && !u.IS_SELF : kind == "unlock" ? u.IS_LOCK == 1 : true);
  return { todo: selected.filter(can), skipped: selected.filter((u) => !can(u)) };
};

// Runs one at a time, so the API checks and logs each person; goes on after a failure
export async function runEachPerson<T>(
  list: T[],
  run: (item: T) => Promise<{ ERROR_CODE: string; ERROR_DESC?: string }>
) {
  let done = 0;
  const failed: { item: T; error: string }[] = [];
  for (const item of list) {
    try {
      const result = await run(item);
      if (result.ERROR_CODE == "00") done++;
      else failed.push({ item, error: `${result.ERROR_CODE}: ${result.ERROR_DESC ?? ""}` });
    } catch (err: any) {
      failed.push({ item, error: String(err?.message ?? err) });
    }
  }
  return { done, failed };
}

// A person's passcode of each type the system uses, and what a branch manager may do with it.
// Reset needs one that is on and open (GET_PASSCODE_BY_USER answers nothing otherwise), unlock
// a locked one (UNLOCK_PASSCODE flips the lock). Oneself (assistants): reset and unlock only.
export type PasscodeState = "none" | "locked" | "off" | "on";
export const passcodeChips = (
  person: { IS_SELF?: boolean; PASSCODES?: { PUREPOSE: string; IS_LOCKED: number; PASSCODE_STATUS: string }[] },
  types: { TYPE_CODE: string; TYPE_NAME?: string }[]
) =>
  types.map((ty) => {
    const p = (person.PASSCODES ?? []).find((x) => String(x.PUREPOSE).toUpperCase() == String(ty.TYPE_CODE).toUpperCase());
    const locked = !!p && p.IS_LOCKED == 1;
    const on = !!p && p.PASSCODE_STATUS == "A";
    const state: PasscodeState = !p ? "none" : locked ? "locked" : on ? "on" : "off";
    return {
      code: ty.TYPE_CODE,
      name: ty.TYPE_NAME || ty.TYPE_CODE,
      state,
      on,
      canAdd: !p && !person.IS_SELF,
      canReset: on && !locked,
      canUnlock: locked,
      canToggle: !!p && !person.IS_SELF,
    };
  });

type PasscodePerson = Parameters<typeof passcodeChips>[0] & { USER_NAME: string };
type PasscodeType = { TYPE_CODE: string; TYPE_NAME?: string };
const typesOf = (types: PasscodeType[], code?: string | null) =>
  code ? types.filter((ty) => String(ty.TYPE_CODE).toUpperCase() == String(code).toUpperCase()) : types;

// Passcode tab filter: someone with a passcode of the type (or any type) in that state
export const filterByPasscode = <T extends PasscodePerson>(
  people: T[],
  types: PasscodeType[],
  type?: string | null,
  state?: PasscodeState | null
) =>
  !type && !state
    ? people
    : people.filter((u) => passcodeChips(u, typesOf(types, type)).some((c) => !state || c.state == state));

// Locked passcodes first, then by name
export const sortByPasscode = <T extends PasscodePerson & { FULL_NAME_LA?: string }>(people: T[], types: PasscodeType[]) => {
  const locked = (u: T) => passcodeChips(u, types).filter((c) => c.state == "locked").length;
  return [...people].sort(
    (a, b) => locked(b) - locked(a) || String(a.FULL_NAME_LA ?? a.USER_NAME).localeCompare(String(b.FULL_NAME_LA ?? b.USER_NAME))
  );
};

// Bulk unlock: every locked passcode of the selected people (of one type when filtered);
// people with none locked are skipped
export const passcodeUnlockPlan = <T extends PasscodePerson>(selected: T[], types: PasscodeType[], type?: string | null) => {
  const todo: { person: T; code: string }[] = [];
  const skipped: T[] = [];
  for (const u of selected) {
    const codes = passcodeChips(u, typesOf(types, type)).filter((c) => c.canUnlock).map((c) => c.code);
    if (codes.length == 0) skipped.push(u);
    for (const code of codes) todo.push({ person: u, code });
  }
  return { todo, skipped };
};
