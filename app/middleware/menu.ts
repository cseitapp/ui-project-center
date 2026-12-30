// Lets a page open only when the user's menus include its path.
// A sub-page (e.g. /project/details/[id]) sets `menuPath` in definePageMeta
// to the menu it belongs to, so it is allowed only for users who have that menu.
export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path == "/home") return;

  const menuStore = useMenuStore();
  await menuStore.acGetLocalMenu();

  const path = to.meta.menuPath ?? to.path;
  const allowed = menuStore.getMenuList.some((el) => el.PATH == path);
  if (!allowed) return navigateTo("/home");
});
