<template>
  <v-layout class="app-shell">
    <layout-app-bar :show-menu="isAdmin" @toggle-drawer="drawer = !drawer" />
    <!-- Only admins get the side menu; staff reach everything from home and the user menu -->
    <layout-nav-drawer v-if="isAdmin" v-model="drawer" />
    <v-main class="app-shell__main">
      <div class="app-shell__frame">
        <slot />
      </div>
    </v-main>
  </v-layout>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";

const loginStore = useLoginStore();
const { mobile } = useDisplay();

// Load the signed-in user before the page renders
await loginStore.setLoginUser();

const isAdmin = computed(() => !loginStore.isGeneral);
const drawer = ref(!mobile.value);
</script>

<style scoped>
.app-shell__main {
  min-height: 100vh;
  background-color: var(--color-surface-page);
}
.app-shell__frame {
  padding: 24px;
}
@media (max-width: 599px) {
  .app-shell__frame {
    padding: 16px;
  }
}
/* Pages start with a v-container; its own padding would add to the frame's */
.app-shell__frame :deep(.v-application__wrap > .v-container) {
  padding: 0;
}
</style>
