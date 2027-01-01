<template>
  <NuxtLayout>
    <v-app class="app-bg">
      <NuxtPage />
    </v-app>
    <feedback-alert />
    <feedback-toast />
    <feedback-loading />
  </NuxtLayout>
</template>

<script setup lang="ts">
// Light / dark / device: applied before the first page shows
useThemeMode().start();
</script>
