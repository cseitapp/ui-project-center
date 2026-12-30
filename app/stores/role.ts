export const useRoleStore = defineStore("roles", {
  state: () => ({
    roleList: [] as RoleModel[],
    userRoleList: [] as UserRoleModel[],
  }),
  getters: {
    getRoleList: (state): RoleModel[] => state.roleList,
    getUserRoleList: (state): UserRoleModel[] => state.userRoleList,
  },
  actions: {
    async acGetRoleList(body: Object | null) {
      const result = await roleService.list(body);
      this.roleList = dataOf(result);
      return result;
    },
    acInsertRole(body: Object) {
      return roleService.save(body);
    },
    async acGetRoleDetailList(body: Object | null) {
      const result = await roleService.details(body);
      this.userRoleList = dataOf(result);
      return result;
    },
    acInsertUserRole(body: Object) {
      return roleService.saveUserRole(body);
    },
  },
});
