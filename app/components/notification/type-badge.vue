<template>
  <!-- A notification type as the app shows it: its picture on its colour. A missing or broken
       picture falls back to a bell, so a deleted file never shows as a broken image. -->
  <span class="ntb" :style="{ width: size + 'px', height: size + 'px', background: bg }" aria-hidden="true">
    <img
      v-if="props.picture && !failed"
      :src="pictureUrl(props.picture)"
      alt=""
      class="ntb__img"
      loading="lazy"
      @error="failed = true"
    />
    <Icon v-else name="material-symbols:notifications-outline-rounded" :size="Math.round(size * 0.55) + 'px'" :style="{ color: textOn(props.color) }" />
  </span>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ picture?: string | null; color?: string | null; size?: number }>(), { size: 36 });
const failed = ref(false);
watch(() => props.picture, () => (failed.value = false));
const size = computed(() => props.size);
const bg = computed(() => (isHexColor(props.color) ? props.color! : "var(--color-surface-page)"));
</script>

<style scoped>
.ntb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  border-radius: 50%;
  border: 1px solid var(--color-line);
  overflow: hidden;
}
.ntb__img {
  width: 62%;
  height: 62%;
  object-fit: contain;
}
</style>
