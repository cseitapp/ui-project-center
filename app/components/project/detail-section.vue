<template>
  <!-- One part of the system details page: title row with an optional action, then content -->
  <section class="detail-section" :aria-labelledby="titleId">
    <header class="detail-section__head">
      <div class="detail-section__titles">
        <h2 :id="titleId" class="detail-section__title">
          {{ props.title }}
          <base-copy-button
            v-if="sectionId"
            :text="sectionLink"
            :label="$t('copySectionLink', { name: props.title })"
            icon="material-symbols:link-rounded"
            class="detail-section__anchor"
          />
        </h2>
        <p v-if="props.hint" class="detail-section__hint">{{ props.hint }}</p>
      </div>
      <div v-if="slots.action" class="detail-section__action">
        <slot name="action" />
      </div>
    </header>
    <div class="detail-section__body" :class="{ 'detail-section__body--pad': props.padded }">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{ title: string; hint?: string; padded?: boolean }>(),
  { padded: false }
);
const slots = useSlots();
// The section's id comes from the page (id="deploy"); its link opens the page at this section
const attrs = useAttrs();
const sectionId = computed(() => (typeof attrs.id == "string" ? attrs.id : ""));
const sectionLink = computed(() =>
  import.meta.client ? location.origin + location.pathname + "#" + sectionId.value : ""
);
const titleId = "section-title-" + useId();
</script>

<style scoped>
.detail-section {
  background: var(--color-surface);
  border: 1px solid var(--color-line);
  border-radius: 10px;
  overflow: hidden;
  scroll-margin-top: 88px;
}
.detail-section__head {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 60px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--color-line);
}
.detail-section__titles {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 12px;
  min-width: 0;
}
.detail-section__title {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text-strong);
}
.detail-section__title {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
/* Shown on hover or keyboard focus; always on touch screens */
.detail-section__anchor {
  opacity: 0;
  transition: opacity 0.15s ease;
}
.detail-section__head:hover .detail-section__anchor,
.detail-section__anchor:focus-visible,
.detail-section__anchor.copy-btn--done {
  opacity: 1;
}
@media (hover: none) {
  .detail-section__anchor {
    opacity: 1;
  }
}
.detail-section__hint {
  font-size: 13px;
  color: var(--color-text-subtle);
}
.detail-section__action {
  margin-left: auto;
  flex-shrink: 0;
}
.detail-section__body--pad {
  padding: 16px 18px;
}
/* Below 960px the section strip sits under the app bar */
@media (max-width: 959px) {
  .detail-section {
    scroll-margin-top: 128px;
  }
}
</style>
