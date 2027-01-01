<template>
  <!-- Top bar: menu button (admins), logo, language and the signed-in user -->
  <v-app-bar flat height="64" color="surface" class="app-bar">
    <template v-slot:prepend>
      <v-app-bar-nav-icon v-if="props.showMenu" :aria-label="$t('toggleMenu')" @click.stop="emit('toggle-drawer')" />
    </template>

    <nuxt-link to="/home" class="app-bar__logo" :class="{ 'ml-4': !props.showMenu }">
      <img :src="dark ? logoWhite : logo" alt="CSE" class="app-bar__logo-img" />
    </nuxt-link>
    <v-spacer />

    <template v-slot:append>
      <div class="d-flex align-center ga-2 mr-2">
        <layout-theme-switch class="d-none d-md-flex" />
        <layout-language-switch class="d-none d-sm-flex" />
        <layout-user-menu />
      </div>
    </template>
  </v-app-bar>
</template>

<script setup lang="ts">
import logo from "~/assets/img/logo/logo_cse.png";
import logoWhite from "~/assets/img/logo/logo_cse_white.png";

const props = defineProps<{ showMenu: boolean }>();
const { dark } = useThemeMode();
const emit = defineEmits(["toggle-drawer"]);
</script>

<style scoped>
.app-bar {
  border-bottom: 1px solid var(--color-line) !important;
}
.app-bar__logo {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.app-bar__logo-img {
  height: 36px;
}
@media (max-width: 599px) {
  .app-bar__logo-img {
    height: 28px;
  }
}
.app-bar__logo:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 4px;
  border-radius: 4px;
}
</style>
