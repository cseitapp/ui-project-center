export const useProjectStore = defineStore("project", {
  state: () => ({
    projectList: [] as ProjectListModel[],
    projectGroup: [] as ProjectGroupModel[],
    projectManager: [] as ProjectManagerModel[],
  }),
  getters: {
    getProjectList: (state): ProjectListModel[] => state.projectList,
    getProjecGroup: (state): ProjectGroupModel[] => state.projectGroup,
    getProjecManager: (state): ProjectManagerModel[] => state.projectManager,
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
  },
});
