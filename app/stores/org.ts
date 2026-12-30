export const useOrgStore = defineStore("org", {
  state: () => ({
    branchList: [] as BranchModel[],
    sectionList: [] as SectionModel[],
    teamList: [] as TeamModel[],
    orgList: [] as any[],
    positionList: [] as PositionModel[],
    directorSectionList: [] as any,
    orgManagementGroup: [] as EmployeeModel[],
    orgManagementDetail: [] as OrgManagementDetailModel[],
    orgManagementList: [] as OrgManagementListModel[],
  }),
  getters: {
    getBranchList: (state) => state.branchList,
    getSectionList: (state) => state.sectionList,
    getTeamList: (state) => state.teamList,
    getOrgList: (state) => state.orgList,
    getPositionList: (state) => state.positionList,
    getDirectorSectionList: (state) => state.directorSectionList,
    getOrgManagementGroup: (state) => state.orgManagementGroup,
    getOrgManagementDetail: (state) => state.orgManagementDetail,
    getOrgManagementList: (state) => state.orgManagementList,
  },
  actions: {
    async acGetBranchList(body: object) {
      const result = await orgService.branches(body);
      this.branchList = dataOf(result);
      return result;
    },
    async acGetSectionList(body: object) {
      const result = await orgService.sections(body);
      this.sectionList = dataOf(result);
      return result;
    },
    async acGetTeamList(body: object) {
      const result = await orgService.teams(body);
      this.teamList = dataOf(result);
      return result;
    },
    async acGetOrganizationList(body: any) {
      const result = await orgService.organizations(body);
      this.orgList = dataOf(result);
      return result;
    },
    async acGetPositionList(body: object) {
      const result = await orgService.positions(body);
      this.positionList = dataOf(result);
      return result;
    },
    async acGetOrgManagementGroup(body: object) {
      const result = await orgService.managementGroup(body);
      this.orgManagementGroup = dataOf(result);
      return result;
    },
    async acGetOrgManagementDetail(body: object) {
      const result = await orgService.managementDetail(body);
      this.orgManagementDetail = dataOf(result);
      return result;
    },
    async acGetOrgManagementList(body: object) {
      const result = await orgService.managementList(body);
      this.orgManagementList = dataOf(result);
      return result;
    },

    // Saves one by one and stops at the first refusal, whose result it returns
    async acInsertOrgManagementList(bodies: Object[]) {
      let result: ResponseModel | undefined;
      for (const body of bodies) {
        result = await this.acInsertOrgManagement(body);
        if (result.ERROR_CODE != "00") break;
      }
      return result;
    },
    acInsertOrgManagement(body: Object) {
      return orgService.saveManagement(body);
    },
  },
});
