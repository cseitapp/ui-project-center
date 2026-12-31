// Is the signed-in user a branch manager (MN_TYPE "B") or assistant ("S") of any system? Then the side menu
// shows "People of my branch". Read once per visit; the API checks every action again.
export function useBranchManager() {
  const loginStore = useLoginStore();
  const state = useState<{ user: string; yes: boolean } | null>("branch-manager", () => null);

  const load = async () => {
    const user = loginStore.user?.USER_NAME;
    if (!user || state.value?.user == user) return;
    try {
      const result = await projectService.managers({ status: "A", project_id: "" });
      state.value = { user, yes: result.ERROR_CODE == "00" && isBranchManager(dataOf(result), user) };
    } catch {
      state.value = { user, yes: false };
    }
  };
  if (import.meta.client) watch(() => loginStore.user?.USER_NAME, load, { immediate: true });

  return { isBranchManager: computed(() => !!state.value?.yes) };
}
