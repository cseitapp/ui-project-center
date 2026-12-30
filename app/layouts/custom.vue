<template>
  <v-layout>
    <layout-app-bar @toggle-drawer="drawer = !drawer" />

    <layout-nav-drawer v-model="drawer" />
    <v-main>
      <slot />
    </v-main>
  </v-layout>
</template>

<script>
export default {
  async setup() {
    const nuxtApp = useNuxtApp();
    const loginStore = useLoginStore();

    // const orgStore = useOrgStore();

    // onMounted(async () => {
    //   ///SET INIT USER STATE
    //   await loginStore.setLoginUser();
    // });

    ///SET INIT USER STATE
    await loginStore.setLoginUser();

    // if (nuxtApp.$isDirector(loginStore.loginUser?.ROLE_CODE)) {
    //   await orgStore.acGetSectionDirectorList(loginStore.loginUser.USER_NAME);
    // }
    const drawer = ref(!loginStore.isGeneral);

    return {
      drawer,
      loginStore,
    };
  },
};
</script>
