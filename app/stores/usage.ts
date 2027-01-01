export const useUsageStore = defineStore("usage", {
  state: () => ({
    usage: null as UsageResult | null,
  }),
  actions: {
    async acGetUsage(body: Object | null) {
      const result = await usageService.stats(body);
      this.usage =
        result.ERROR_CODE == "00"
          ? {
              systems: dataOf<UsageSystem>(result),
              daily: Array.isArray(result.DAILY) ? result.DAILY : [],
              hours: Array.isArray(result.HOURS) ? result.HOURS : [],
              onlineUsers: Number(result.ONLINE_USERS ?? 0),
              days: Number(result.DAYS ?? 30),
            }
          : null;
      return result;
    },
  },
});
