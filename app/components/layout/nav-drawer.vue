<template>
  <!-- Side menu for admins: open beside the page on wide screens, slides over it on phones -->
  <v-navigation-drawer v-model="open" width="256" color="surface" class="nav-drawer" :aria-label="$t('mainNav')">
    <layout-menu-list />
  </v-navigation-drawer>
</template>

<script setup lang="ts">
const open = defineModel<boolean>();
</script>

<style scoped>
.nav-drawer {
  border-right: 1px solid var(--color-line) !important;
}
</style>
