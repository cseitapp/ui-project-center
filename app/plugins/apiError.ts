// The stores call the API through $apiFetch. Pages open the loading overlay and close it
// after the call; when a call fails that line is never reached. Close it here, tell the
// user, and go to login when the session ended.
export default defineNuxtPlugin((nuxtApp: any) => {
  const show = (type: string, key: string) => {
    nuxtApp.$closeLoading();
    nuxtApp.$openAlert(type, nuxtApp.$t(key));
  };

  const apiFetch = $fetch.create({
    // The UI server already retries; a second round only keeps the user waiting
    retry: 0,
    onRequestError() {
      show("E", "serviceUnavailable");
    },
    onResponseError({ response }) {
      if (response.status === 401) {
        show("W", "sessionExpired");
        nuxtApp.$router.push("/");
      } else {
        show("E", response.status === 403 ? "noPermission" : "serviceUnavailable");
      }
    },
  });

  return { provide: { apiFetch } };
});
