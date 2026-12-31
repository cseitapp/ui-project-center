// The body of an INSERT_ROLES UPDATE that keeps every field of the role; `change` sets the
// fields to change (order, is_default). The server fills in the acting user.
export const roleUpdateBody = (r: RoleModel, change: { order?: number; is_default?: number } = {}) => ({
  role_id: r.ROLE_ID,
  project_id: r.PRO_ID,
  name_la: r.ROLE_NAME_LA ?? "",
  name_en: r.ROLE_NAME_EN ?? "",
  role_code: r.ROLE_CODE,
  order: change.order ?? r.ROLE_ORDER,
  is_default: change.is_default ?? (r.IS_DEFAULT == 1 ? 1 : 0),
  action: ACTION_CODE.UPDATE,
});

// The menus a role should hold after ticking (on) or unticking (off) some of its sub menus
// and main menus without sub menus. A group keeps its main menu while any sub menu stays,
// and loses it when its last sub menu goes. Answers what to insert and what to delete.
export const roleMenuDiff = (
  held: { MENU_ID: any; SUB_MENU_ID?: any; TYPE?: any }[],
  all: { MENU_ID: any; SUB_MENU_ID?: any; TYPE?: any }[],
  changes: Map<string, boolean>
) => {
  const has = new Set(held.map((x) => String(x.MENU_ID)));
  const want = new Set(has);
  changes.forEach((on, id) => (on ? want.add(id) : want.delete(id)));
  const touchedGroups = new Set<string>();
  changes.forEach((_on, id) => {
    const m = all.find((x) => String(x.MENU_ID) == id);
    if (m && m.TYPE != "M" && m.SUB_MENU_ID) touchedGroups.add(String(m.SUB_MENU_ID));
  });
  touchedGroups.forEach((mainId) => {
    const subs = all.filter((x) => x.TYPE != "M" && String(x.SUB_MENU_ID) == mainId);
    if (subs.some((s) => want.has(String(s.MENU_ID)))) want.add(mainId);
    else want.delete(mainId);
  });
  return {
    insert: [...want].filter((id) => !has.has(id)),
    remove: [...has].filter((id) => !want.has(id)),
  };
};
