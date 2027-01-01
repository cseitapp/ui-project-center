// Tells the API that this page is open and in use, for "online now" (utils/heartbeat.ts).
// Only while someone is logged in and the tab is visible. Started once in app.vue.
let started = false;

export function useHeartbeat() {
  const loginStore = useLoginStore();
  let last = 0;
  let sending = false;
  // The session ended (401): wait for the next login before sending again
  let stopped = false;

  const beat = async (returning = false) => {
    const visible = document.visibilityState === "visible";
    if (sending || stopped || !shouldBeat({ loggedIn: !!loginStore.user, visible, last, now: Date.now(), returning })) return;
    sending = true;
    last = Date.now();
    try {
      await $fetch("/api/auth/heartbeat", { method: "POST" });
    } catch (error: any) {
      if (error?.statusCode === 401 || error?.status === 401) stopped = true;
    } finally {
      sending = false;
    }
  };

  const start = () => {
    if (started || import.meta.server) return;
    started = true;
    watch(
      () => loginStore.user?.USER_NAME,
      (user) => {
        stopped = false;
        last = 0;
        if (user) beat();
      },
      { immediate: true }
    );
    setInterval(() => beat(), 30 * 1000);
    document.addEventListener("visibilitychange", () => beat(true));
  };

  return { start };
}
