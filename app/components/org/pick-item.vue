<template>
  <!-- One item of a pick dialog: a checkbox, or a ticked, locked one marked "Added" when it is already assigned -->
  <div :class="['pick-item', { 'pick-item--added': props.added, 'pick-item--sub': props.sub }]">
    <v-checkbox
      v-if="props.added"
      :model-value="true"
      color="primary"
      density="compact"
      hide-details
      disabled
      :label="props.label"
    />
    <v-checkbox
      v-else
      v-model="selected"
      color="primary"
      density="compact"
      hide-details
      :label="props.label"
      :value="props.value"
    />
    <span v-if="props.added" class="pick-item__tag">{{ $t("added") }}</span>
  </div>
</template>

<script setup lang="ts">
const selected = defineModel<any[]>("selected");
const props = defineProps<{ label: string; value: any; added: boolean; sub?: boolean }>();
</script>

<style scoped>
.pick-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px 0 4px;
  border-radius: 8px;
}
.pick-item:hover {
  background: var(--color-surface-page);
}
.pick-item--sub {
  padding-left: 16px;
}
.pick-item :deep(.v-checkbox) {
  flex: 1 1 auto;
  min-width: 0;
}
.pick-item--added :deep(.v-label) {
  opacity: 1;
  color: var(--color-text-subtle);
}
.pick-item__tag {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
  color: var(--color-primary-dark);
  font-size: var(--font-size-small);
  font-weight: 600;
}
</style>
