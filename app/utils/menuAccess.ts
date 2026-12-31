// Rules for giving menus to a role or person and taking them away, shared by the menu
// settings page and its dialogs. `mine` is what the role (or person) has now.

type MenuRow = { MENU_ID: any; SUB_MENU_ID?: any; TYPE?: any };

// The menus to take away: a main menu takes its sub menus, and the last sub menu of a
// group takes its main menu, so no empty group is left
export const removalOf = (mine: MenuRow[], menuId: string) => {
  const menuList = mine
    .filter((el) => el.MENU_ID == menuId || el.SUB_MENU_ID == menuId)
    .map(({ MENU_ID }) => String(MENU_ID));
  const sub = mine.find((el) => el.MENU_ID == menuId && el.TYPE != "M");
  if (sub?.SUB_MENU_ID) {
    const others = mine.filter((el) => el.SUB_MENU_ID == sub.SUB_MENU_ID && el.MENU_ID != menuId);
    if (others.length == 0 && mine.some((el) => el.MENU_ID == sub.SUB_MENU_ID)) menuList.push(String(sub.SUB_MENU_ID));
  }
  return menuList;
};

// The menus to give for one sub menu: the sub menu, and its main menu when it is missing
export const additionOf = (mine: MenuRow[], menu: MenuRow) => {
  const ids = [String(menu.MENU_ID)];
  if (menu.TYPE != "M" && menu.SUB_MENU_ID && !mine.some((el) => el.MENU_ID == menu.SUB_MENU_ID)) {
    ids.push(String(menu.SUB_MENU_ID));
  }
  return ids;
};

// The body of an INSERT_MENU UPDATE that keeps every field of the menu and sets its order
export const menuOrderBody = (m: AllMenuModel, order: number, projectId: string | undefined, user: string | undefined) => ({
  project_id: projectId,
  menu_id: m.MENU_ID,
  user,
  status: String(m.ENABLE ?? ""),
  icon: m.ICON ?? "",
  css_icon: m.CSS_ICON ?? "",
  type: m.TYPE,
  color: m.COLOR ?? "",
  name_en: m.MENU_NAME_EN ?? "",
  name_la: m.MENU_NAME_LA ?? "",
  order,
  path: m.PATH ?? "",
  sub_menu_id: m.SUB_MENU_ID ?? "",
  desc: m.MENU_DESC ?? "",
  action: ACTION_CODE.UPDATE,
});
