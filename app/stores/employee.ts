export const useEmployeeStore = defineStore("employee", {
  state: () => ({
    employeeList: [] as EmployeeModel[],
  }),
  getters: {
    getEmployeeList: (state): EmployeeModel[] => state.employeeList,
  },
  actions: {
    async acGetEmployeeList(body: Object | null) {
      const result = await employeeService.list(body);
      this.employeeList = dataOf(result);
      return result;
    },
  },
});
