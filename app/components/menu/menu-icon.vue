<template>
  <!-- A menu's icon tile: the uploaded image, else its CSS icon, else a plain page icon -->
  <span class="menu-icon" :class="{ 'menu-icon--sm': props.small }" aria-hidden="true">
    <img v-if="props.item.ICON && !broken" :src="src" alt="" @error="broken = true" />
    <Icon v-else :name="props.item.CSS_ICON || fallback" :size="props.small ? '1rem' : '1.2rem'" />
  </span>
</template>

<script setup lang="ts">
const props = defineProps<{ item: { ICON?: string | null; CSS_ICON?: string | null; TYPE?: string }; small?: boolean }>();

const broken = ref(false);
const src = computed(() => "/api/image/menu?filePath=" + encodeURIComponent(props.item.ICON ?? ""));
const fallback = computed(() =>
  props.item.TYPE == "M" ? "material-symbols:folder-outline-rounded" : "material-symbols:description-outline-rounded"
);
watch(() => props.item.ICON, () => (broken.value = false));
</script>

<style scoped>
.menu-icon {
  display: inline-grid;
  place-items: center;
  flex: 0 0 32px;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--color-surface-page);
  color: var(--color-text-strong);
  overflow: hidden;
}
.menu-icon--sm {
  flex-basis: 24px;
  width: 24px;
  height: 24px;
  border-radius: 6px;
}
.menu-icon img {
  width: 70%;
  height: 70%;
  object-fit: contain;
}
</style>
