import { useI18n } from "vue-i18n";

// The signed-in user's menus for the side menu.
// Home, People of my branch and Guideline are fixed entries; their names come from the locale files.
const FIXED_NAMES: Record<string, string> = { HOME: "homeMenu", BRANCH: "branchUsersMenu", GUIDELINE: "guidelineMenu" };

const fixedItem = (id: string, path: string, icon: string): MenuModel => ({
  ROLE_ID: "",
  MENU_ID: id,
  ICON: icon,
  CSS_ICON: icon,
  MENU_NAME_EN: "",
  MENU_NAME_LA: "",
  PATH: path,
  TYPE: "",
  ENABLE: 1,
  MENU_ORDER: 0,
  SUB_MENU_ID: "",
  COLOR: "",
  MENU_DESC: "",
});

export const HOME_ITEM = fixedItem("HOME", "/home", "material-symbols:home-outline-rounded");
// For branch managers and assistants (useBranchManager). Once the page is also a menu in the
// database (given to ADMIN), that menu is shown instead, so it is not listed twice.
export const BRANCH_ITEM = fixedItem("BRANCH", "/branch/users", "material-symbols:location-away-outline-rounded");
export const GUIDELINE_ITEM = fixedItem("GUIDELINE", "/guideline", "material-symbols:menu-book-outline-rounded");

export function useNavMenu() {
  const menuStore = useMenuStore();
  const route = useRoute();
  const { t, locale } = useI18n();

  if (menuStore.getMenuList.length <= 0) menuStore.acGetLocalMenu();

  const all = computed<MenuModel[]>(() => menuStore.getMenuList);
  // Main menus (TYPE "M") are the group headings; the rest are pages under them
  const mainMenus = computed(() => all.value.filter((el) => el.TYPE == "M"));
  const pages = computed(() => all.value.filter((el) => el.TYPE != "M"));
  const pagesOf = (main: MenuModel) => pages.value.filter((el) => el.SUB_MENU_ID == main.MENU_ID);
  const branchInMenus = computed(() => pages.value.some((el) => el.PATH == BRANCH_ITEM.PATH));

  const nameOf = (item?: MenuModel): string => {
    if (!item) return "";
    const key = FIXED_NAMES[item.MENU_ID];
    if (key) return t(key);
    return (locale.value == "en" ? item.MENU_NAME_EN : item.MENU_NAME_LA) || item.MENU_NAME_LA || "";
  };

  // The page being shown: the menu whose path is the longest match for the URL
  const current = computed<MenuModel | undefined>(() => {
    const path = route.path;
    const fixed = branchInMenus.value ? [HOME_ITEM, GUIDELINE_ITEM] : [HOME_ITEM, BRANCH_ITEM, GUIDELINE_ITEM];
    const matches = [...fixed, ...pages.value].filter(
      (el) => el.PATH && (path == el.PATH || path.startsWith(el.PATH.replace(/\/$/, "") + "/"))
    );
    return matches.sort((a, b) => (b.PATH ?? "").length - (a.PATH ?? "").length)[0];
  });

  const isActive = (item: MenuModel) => current.value?.MENU_ID == item.MENU_ID;

  return { mainMenus, pagesOf, nameOf, isActive, branchInMenus };
}
