<template>
  <!-- $openLoading / $closeLoading. Clicks are blocked at once; the card shows only after
       200ms, so quick calls don't flash. -->
  <div v-if="$isLoading.open" :class="['fb-loading', { 'fb-loading--shown': shown }]" aria-busy="true">
    <div v-if="shown" class="fb-loading__card" role="status" aria-live="polite">
      <span class="fb-loading__spinner" aria-hidden="true" />
      <span class="fb-loading__text">{{ $t("loadingText") }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const nuxtApp: any = useNuxtApp();
const shown = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
watch(
  () => nuxtApp.$isLoading.open,
  (open) => {
    clearTimeout(timer);
    shown.value = false;
    if (open) timer = setTimeout(() => (shown.value = true), 200);
  },
  { immediate: true }
);
onBeforeUnmount(() => clearTimeout(timer));
</script>

<style scoped>
.fb-loading {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: grid;
  place-items: center;
  background: transparent;
  cursor: progress;
  transition: background-color 0.2s ease;
}
.fb-loading--shown {
  background: rgba(15, 23, 42, 0.24);
}
.fb-loading__card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 22px;
  border: 1px solid var(--color-line);
  border-radius: 12px;
  background: var(--color-surface);
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.16);
  animation: fb-fade 0.15s ease-out;
}
.fb-loading__spinner {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 3px solid rgba(var(--v-theme-primary), 0.18);
  border-top-color: rgb(var(--v-theme-primary));
  animation: fb-spin 0.8s linear infinite;
}
.fb-loading__text {
  font-weight: 600;
  color: var(--color-text-strong);
}
@keyframes fb-spin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes fb-fade {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
}
@media (prefers-reduced-motion: reduce) {
  .fb-loading__spinner {
    animation-duration: 2.4s;
  }
  .fb-loading__card {
    animation: none;
  }
}
</style>
