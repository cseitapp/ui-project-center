// Pure helpers for the add / edit system form. No Nuxt imports, so tests can load this file on its own.

// Names compared without case and extra spaces
export const normName = (v: string | null | undefined) =>
  (v ?? "").trim().replace(/\s+/g, " ").toLowerCase();

type Named = { PRO_ID: string; PRO_NAME_LA?: string | null; PRO_NAME_EN?: string | null };

// Other systems with the same Lao or English name (the system being edited is left out)
export const sameNameSystems = <T extends Named>(list: T[], la: string, en: string, selfId?: string | null) => {
  const l = normName(la);
  const e = normName(en);
  const others = list.filter((p) => p.PRO_ID != selfId);
  return {
    la: l ? (others.find((p) => normName(p.PRO_NAME_LA) == l) ?? null) : null,
    en: e ? (others.find((p) => normName(p.PRO_NAME_EN) == e) ?? null) : null,
  };
};

// An Iconify name: collection:icon
export const isIconName = (v: string | null | undefined) => /^[a-z0-9-]+:[a-z0-9-]+$/i.test((v ?? "").trim());

// Icons other systems use, most used first, then the given ones; no repeats
export const iconChoices = (used: (string | null | undefined)[], extra: string[]) => {
  const count = new Map<string, number>();
  for (const i of used) if (isIconName(i)) count.set(i!.trim(), (count.get(i!.trim()) ?? 0) + 1);
  const fromSystems = [...count].sort((a, b) => b[1] - a[1]).map(([name]) => name);
  return [...new Set([...fromSystems, ...extra])];
};

export type FormSnapshot = Record<string, unknown>;
// The form has changes when any field differs from the snapshot taken when it was loaded
export const formChanged = (before: FormSnapshot, now: FormSnapshot) =>
  Object.keys({ ...before, ...now }).some((k) => String(before[k] ?? "") != String(now[k] ?? ""));

export type StarterRole = { name_la: string; name_en: string; role_code: string; order: number; is_default: number };

// Roles to create in a new system, copied from roles of another one (names, code, order,
// default; not their menus: menus belong to each system). Order follows the source; only
// one role stays default.
export const copyRoles = (
  roles: { ROLE_NAME_LA?: string | null; ROLE_NAME_EN?: string | null; ROLE_CODE: string; ROLE_ORDER?: number | null; IS_DEFAULT?: unknown }[]
): StarterRole[] => {
  let hasDefault = false;
  return [...roles]
    .sort((a, b) => (Number(a.ROLE_ORDER) || 0) - (Number(b.ROLE_ORDER) || 0))
    .map((r, i) => {
      const isDefault = !hasDefault && r.IS_DEFAULT == 1;
      if (isDefault) hasDefault = true;
      return {
        name_la: r.ROLE_NAME_LA ?? "",
        name_en: r.ROLE_NAME_EN ?? r.ROLE_NAME_LA ?? "",
        role_code: r.ROLE_CODE,
        order: i + 1,
        is_default: isDefault ? 1 : 0,
      };
    });
};
