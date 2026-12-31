export const useSessionStore = defineStore("sessions", {
  state: () => ({
    sessionList: [] as SessionModel[],
    sessionTotal: null as SessionTotal | null,
  }),
  actions: {
    // { project_id, status?: A|R|E, user_name?, days? }
    async acGetSessionList(body: Object | null) {
      const result = await sessionService.list(body);
      this.sessionList = dataOf(result);
      this.sessionTotal = result.ERROR_CODE == "00" ? (result.TOTAL ?? null) : null;
      return result;
    },
    async acGetTokenList(body: Object | null): Promise<RefreshTokenModel[]> {
      return dataOf(await sessionService.tokens(body));
    },
    // { project_id, session_id? | user_name?, reason } — neither id: every session of the system
    acRevokeSession(body: Object) {
      return sessionService.revoke(body);
    },
  },
});
