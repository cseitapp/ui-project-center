<template>
  <!-- Light / dark / follow the device; the choice is kept for the next visit -->
  <v-btn-toggle
    :model-value="mode"
    mandatory
    density="compact"
    variant="outlined"
    rounded="lg"
    divided
    color="primary"
    class="theme-switch"
    :aria-label="$t('themeMode')"
    @update:model-value="setMode"
  >
    <v-btn
      v-for="o in options"
      :key="o.value"
      :value="o.value"
      size="small"
      :aria-label="$t(o.label)"
      :title="$t(o.label)"
    >
      <Icon :name="o.icon" size="1.05rem" class="theme-switch__icon" />
    </v-btn>
  </v-btn-toggle>
</template>

<script setup lang="ts">
const { mode, setMode } = useThemeMode();

const options: { value: ThemeMode; icon: string; label: string }[] = [
  { value: "light", icon: "material-symbols:light-mode-outline-rounded", label: "themeLight" },
  { value: "dark", icon: "material-symbols:dark-mode-outline-rounded", label: "themeDark" },
  { value: "system", icon: "material-symbols:computer-outline-rounded", label: "themeSystem" },
];
</script>

<style scoped>
.theme-switch {
  height: 32px !important;
  border-color: var(--color-line-strong) !important;
}
.theme-switch .v-btn {
  min-width: 36px;
  padding: 0 8px;
}
.theme-switch__icon {
  color: inherit;
}
</style>
