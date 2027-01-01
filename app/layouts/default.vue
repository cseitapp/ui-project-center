<template>
  <!-- Pages without the app bar (sign-in): the page, then the footer -->
  <v-layout>
    <v-main class="plain-main"><slot /></v-main>
    <layout-app-footer />
  </v-layout>
</template>

<style scoped>
.plain-main {
  overflow: hidden !important;
}
/* app.vue puts a v-app inside: its full-screen height plus the footer's padding
   made the page taller than the screen, so it scrolled. The page sets its own height. */
.plain-main :deep(.v-application),
.plain-main :deep(.v-application__wrap) {
  min-height: 0;
}
</style>
