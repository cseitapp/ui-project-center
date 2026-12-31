<template>
  <!-- $openAlert("S", ...): goes away by itself; a new one replaces it -->
  <v-snackbar
    :key="$toastState.key"
    v-model="$toastState.open"
    :timeout="5000"
    :location="phone ? 'bottom' : 'bottom end'"
    :z-index="3100"
    color="surface"
    rounded="lg"
    elevation="6"
    class="fb-toast"
    content-class="fb-toast__content"
  >
    <div class="fb-toast__row" role="status" aria-live="polite">
      <span class="fb-toast__icon" aria-hidden="true">
        <Icon name="material-symbols:check-rounded" size="1.1rem" />
      </span>
      <span class="fb-toast__text">{{ $toastState.message }}</span>
    </div>
    <template #actions>
      <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="$toastState.open = false">
        <Icon name="material-symbols:close-rounded" size="1.1rem" />
      </v-btn>
    </template>
  </v-snackbar>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";
const { xs: phone } = useDisplay();
</script>

<style scoped>
.fb-toast :deep(.fb-toast__content) {
  border: 1px solid var(--color-line);
  border-left: 4px solid rgb(var(--v-theme-success));
  color: var(--color-text-strong);
}
.fb-toast__row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.fb-toast__icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(var(--v-theme-success), 0.12);
  color: rgb(var(--v-theme-success));
}
.fb-toast__text {
  padding-top: 2px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
</style>
