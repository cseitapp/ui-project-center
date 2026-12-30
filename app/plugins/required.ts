export default defineNuxtPlugin((nuxtApp) => {
  //   nuxtApp.provide("textFieldRule", [
  //     (v: any) => (v ? true : "PleaseEnterData"),
  //   ]);
  return {
    provide: {
      userNameTextFieldRule: (v: any) => (v ? true : nuxtApp.$t("enterEmployeeId")),
      passwordTextFieldRule: (v: any) => (v ? true : nuxtApp.$t("enterPassword")),
      textFieldRule: (v: any) => (v ? true : nuxtApp.$t("PleaseEnterData")),
      selectionRule: (v: any) => (v ? true : nuxtApp.$t("PleaseSelectData")),
      countMinRule: (v: any, min: number) =>
        (v && v.length >= min) || nuxtApp.$t("minChars", { min }),
    },
  };
});
