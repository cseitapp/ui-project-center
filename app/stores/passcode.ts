export const usePasscodeStore = defineStore("passcode", {
  state: () => ({
    passcodeList: [] as PasscodeInfoModel[],
    passcodeTypeList: [] as PasscodeTypeModel[],
  }),
  getters: {
    getPasscodeList: (state): PasscodeInfoModel[] => state.passcodeList,
    getPasscodeTypeList: (state): PasscodeTypeModel[] => state.passcodeTypeList,
  },
  actions: {
    async acGetPasscodeList(body: Object | null) {
      const result = await passcodeService.list(body);
      this.passcodeList = dataOf(result);
      return result;
    },
    async acGetPasscodeType(body: Object | null) {
      const result = await passcodeService.types(body);
      this.passcodeTypeList = dataOf(result);
      return result;
    },
    acCreatePasscode(body: Object) {
      return passcodeService.create(body);
    },
    acInsertUpdatePasscode(body: Object) {
      return passcodeService.save(body);
    },
    acChangePasscode(body: Object) {
      return passcodeService.change(body);
    },
    acResetPasscode(body: Object) {
      return passcodeService.reset(body);
    },
    acUnlockPasscode(body: Object) {
      return passcodeService.unlock(body);
    },
    async acGetPasscodeLog(body: Object | null): Promise<UserActionLogModel[]> {
      return dataOf(await passcodeService.log(body));
    },
  },
});
