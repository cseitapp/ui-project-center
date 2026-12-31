export const useUserStore = defineStore("user", {
  state: () => ({
    userLoginList: [] as UserLoginModel[],
    actionLogList: [] as UserActionLogModel[],
  }),
  getters: {
    getUserLoginList: (state): UserLoginModel[] => state.userLoginList,
  },
  actions: {
    async acGetUserLoginList(body: Object | null) {
      const result = await userService.logins(body);
      this.userLoginList = dataOf(result);
      return result;
    },
    acInsertUpdateUserLoginList(body: Object | null) {
      return userService.saveLogin(body);
    },
    acUnlockUserLogin(body: Object | null) {
      return userService.unlock(body);
    },
    acResetPasswordUserLogin(body: Object | null) {
      return userService.resetPassword(body);
    },
    acChangePasswordUserLogin(body: Object | null) {
      return userService.changePassword(body);
    },
    acResetDeviceCode(body: Object | null) {
      return userService.resetDevice(body);
    },
    async acGetAccountLog(body: Object | null): Promise<UserActionLogModel[]> {
      return dataOf(await userService.accountLog(body));
    },
    async acGetActionLog(body: Object | null) {
      const result = await userService.actionLog(body);
      this.actionLogList = dataOf(result);
      return result;
    },
  },
});
