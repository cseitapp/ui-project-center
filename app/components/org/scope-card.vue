<template>
  <!-- One kind of access on the employee details page: heading with a count and Add, then its items -->
  <section class="scope-card" :aria-labelledby="headId">
    <header class="scope-card__head">
      <Icon :name="props.icon" size="1.25rem" class="scope-card__icon" />
      <h2 :id="headId" class="scope-card__title">{{ props.title }}</h2>
      <span class="scope-card__count">{{ props.count }}</span>
      <v-btn variant="text" color="primary" size="small" rounded="lg" class="text-none scope-card__add" @click="emit('add')">
        <Icon name="material-symbols:add-rounded" size="1.1rem" class="mr-1" />
        {{ $t("addItem") }}
      </v-btn>
    </header>
    <p v-if="props.count == 0" class="scope-card__empty">{{ $t("scopeEmpty") }}</p>
    <div v-else class="scope-card__body"><slot /></div>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{ title: string; icon: string; count: number }>();
const emit = defineEmits<{ add: [] }>();
const headId = useId();
</script>

<style scoped>
.scope-card {
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface);
  overflow: hidden;
}
.scope-card__head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 8px 10px 16px;
  border-bottom: 1px solid var(--color-line);
}
.scope-card__icon {
  color: var(--color-text-subtle);
  flex: 0 0 auto;
}
.scope-card__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.scope-card__count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 22px;
  padding: 0 6px;
  border-radius: 6px;
  background: var(--color-surface-page);
  border: 1px solid var(--color-line);
  font-size: var(--font-size-small);
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
}
.scope-card__add {
  margin-left: auto;
}
.scope-card__empty {
  padding: 20px 16px;
  color: var(--color-text-subtle);
}
.scope-card__body {
  padding: 4px 0;
}

/* Items and group headings the page puts in the slot */
.scope-card__body :deep(.scope-group) {
  padding: 10px 16px 2px;
  font-size: var(--font-size-small);
  font-weight: 600;
  color: var(--color-text-subtle);
}
.scope-card__body :deep(.scope-group--sub) {
  padding-left: 28px;
}
.scope-card__body :deep(.scope-item) {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 52px;
  padding: 6px 8px 6px 16px;
}
.scope-card__body :deep(.scope-item + .scope-item) {
  border-top: 1px solid var(--color-line);
}
.scope-card__body :deep(.scope-item--sub) {
  padding-left: 28px;
}
.scope-card__body :deep(.scope-item__text) {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
}
.scope-card__body :deep(.scope-item__sub) {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.scope-card__body :deep(.scope-item__code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.scope-card__body :deep(.scope-item__remove) {
  color: var(--color-text-subtle);
  flex: 0 0 auto;
}
.scope-card__body :deep(.scope-item__remove:hover) {
  color: rgb(var(--v-theme-error));
}
</style>
