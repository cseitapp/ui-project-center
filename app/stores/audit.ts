export const useAuditStore = defineStore("audit", {
  state: () => ({
    auditList: [] as AuditLogModel[],
    auditTotal: 0,
    auditLimit: 0,
  }),
  actions: {
    async acGetAuditLog(body: Object | null) {
      const result = await auditService.list(body);
      this.auditList = dataOf(result);
      this.auditTotal = result.ERROR_CODE == "00" ? Number(result.TOTAL ?? this.auditList.length) : 0;
      this.auditLimit = result.ERROR_CODE == "00" ? Number(result.LIMIT ?? 0) : 0;
      return result;
    },
  },
});
