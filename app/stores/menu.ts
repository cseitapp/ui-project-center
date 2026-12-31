// @ts-ignore
import CryptoJS from "crypto-js";

// The signed-in user's menus are kept encrypted in localStorage, so the menu middleware
// can check a page without calling the API
const menuKey = (): string => appContext().$env.menukey;

export const useMenuStore = defineStore("menu", {
  state: () => ({
    menuList: [] as MenuModel[],
    roleMenuList: [] as MenuModel[],
    userMenuList: [] as UserMenuModel[],
    allMenuList: [] as AllMenuModel[],
  }),
  getters: {
    getMenuList: (state): MenuModel[] => state.menuList,
    getAllMenuList: (state): AllMenuModel[] => state.allMenuList,
    getMenuStatus: (): CodeAndTextModel[] => activeNumberStatuses(),
  },
  actions: {
    async acGetLoginMenuList(body: object) {
      const result = await menuService.roleMenus(body);
      this.menuList = dataOf(result);
      if (result.ERROR_CODE == "00") {
        const ciphertext = CryptoJS.AES.encrypt(JSON.stringify(result.DATA), menuKey()).toString();
        localStorage.setItem(menuKey(), ciphertext);
      }
      return result;
    },
    async acGetRoleMenuList(body: object) {
      const result = await menuService.roleMenus(body);
      this.roleMenuList = dataOf(result);
      return result;
    },
    async acGetUserMenuList(body: object) {
      const result = await menuService.userMenus(body);
      this.userMenuList = dataOf(result);
      return result;
    },
    acInsertMenuUser(body: Object) {
      return menuService.saveUserMenu(body);
    },
    async acGetAllMenuList(body: object) {
      const result = await menuService.list(body);
      this.allMenuList = dataOf(result);
      return result;
    },

    acGetLocalMenu() {
      const menu = localStorage.getItem(menuKey());
      if (menu) {
        const bytes = CryptoJS.AES.decrypt(menu, menuKey());
        this.menuList = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
      }
    },

    acInsertMenu(body: Object) {
      return menuService.save(body);
    },
    acInsertMenuRole(body: Object) {
      return menuService.saveRoleMenu(body);
    },
  },
});
