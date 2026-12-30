export const useProjectStore = defineStore("project", {
  state: () => ({
    projectList: [] as ProjectListModel[],
    projectGroup: [] as ProjectGroupModel[],
    projectManager: [] as ProjectManagerModel[],
    projectDeploy: [] as ProjectDeployModel[],
    projectUnit: [] as ProjectUnitModel[],
  }),
  getters: {
    getProjectList: (state): ProjectListModel[] => state.projectList,
    getProjecGroup: (state): ProjectGroupModel[] => state.projectGroup,
    getProjecManager: (state): ProjectManagerModel[] => state.projectManager,
    getProjectDeploy: (state): ProjectDeployModel[] => state.projectDeploy,
    getProjectUnit: (state): ProjectUnitModel[] => state.projectUnit,
    getDeployTypes: (): CodeAndTextModel[] => DEPLOY_TYPES,
    getDeployEnvs: (): CodeAndTextModel[] => DEPLOY_ENVS,
    getProjectType: (): CodeAndTextModel[] => PROJECT_TYPES,
    getProtocolCode: () => PROTOCOL_CODE,
    getProjectStatus: (): CodeAndTextModel[] => projectStatuses(),
    getProjectManagerType: (): CodeAndTextModel[] => projectManagerTypes(),
  },
  actions: {
    async acGetProjectList(body: Object | null) {
      const result = await projectService.list(body);
      this.projectList = dataOf(result);
      return result;
    },
    acInsertProjectInfo(body: Object) {
      return projectService.save(body);
    },
    async acGetProjectGroup(body: Object | null) {
      const result = await projectService.groups(body);
      this.projectGroup = dataOf(result);
      return result;
    },
    acInsertProjectGroup(body: Object) {
      return projectService.saveGroup(body);
    },
    async acGetProjectManger(body: Object | null) {
      const result = await projectService.managers(body);
      this.projectManager = dataOf(result);
      return result;
    },
    acInsertProjectManager(body: Object) {
      return projectService.saveManager(body);
    },
    async acGetProjectDeploy(body: Object | null) {
      const result = await projectService.deploys(body);
      this.projectDeploy = dataOf(result);
      return result;
    },
    acInsertProjectDeploy(body: Object) {
      return projectService.saveDeploy(body);
    },
    async acGetProjectUnit(body: Object | null) {
      const result = await projectService.units(body);
      this.projectUnit = dataOf(result);
      return result;
    },
    acInsertProjectUnit(body: Object) {
      return projectService.saveUnit(body);
    },
    // Systems the signed-in user sees on the home page (filtered by their units)
    async acGetMyProjects(body: Object | null) {
      const result = await projectService.mine(body);
      this.projectList = dataOf(result);
      return result;
    },
  },
});
