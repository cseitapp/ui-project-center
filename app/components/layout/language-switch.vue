<template>
  <!-- Lao / English; the choice is kept for the next visit -->
  <v-btn-toggle
    v-model="locale"
    mandatory
    density="compact"
    variant="outlined"
    rounded="lg"
    divided
    color="primary"
    class="language-switch"
    :aria-label="$t('switchLanguage')"
  >
    <v-btn value="la" size="small" :lang="'lo'">{{ $t("langLa") }}</v-btn>
    <v-btn value="en" size="small" lang="en">{{ $t("langEn") }}</v-btn>
  </v-btn-toggle>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const { locale } = useI18n();

watch(
  locale,
  (value) => {
    localStorage.setItem(LOCALE_STORAGE_KEY, value);
    document.documentElement.lang = value == "la" ? "lo" : value;
  },
  { immediate: true }
);
</script>

<style scoped>
.language-switch {
  height: 32px !important;
  border-color: var(--color-line-strong) !important;
}
.language-switch .v-btn {
  min-width: 44px;
  font-size: var(--font-size-small);
  letter-spacing: 0;
  text-transform: none;
}
</style>
