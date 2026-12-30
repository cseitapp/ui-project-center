// Lets the stores and services reach the app after an await (see composables/useApi.ts)
export default defineNuxtPlugin((nuxtApp) => {
  bindNuxtApp(nuxtApp);
});
