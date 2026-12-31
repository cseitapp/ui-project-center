<template>
  <!-- A #RRGGBB field: type it, or open the picker from the swatch or the arrow.
       The picker has a colour area, colours already in use (suggested) and base colours. -->
  <v-text-field
    :model-value="props.modelValue"
    :label="props.label"
    :rules="[(v: string) => !v || isHexColor(v) || $t('colorHint')]"
    placeholder="#0059FF"
    maxlength="7"
    variant="outlined"
    density="comfortable"
    rounded="lg"
    color="primary"
    class="cf"
    @update:model-value="onType"
  >
    <template #prepend-inner>
      <button
        type="button"
        class="cf-swatch"
        :style="{ background: ok ? props.modelValue : 'transparent' }"
        :aria-label="$t('pickColor')"
        :aria-expanded="open"
        @click="open = true"
      />
    </template>
    <template #append-inner>
      <v-menu v-model="open" :close-on-content-click="false" location="bottom end" offset="8">
        <template #activator="{ props: menu }">
          <button v-bind="menu" type="button" class="cf-arrow" :aria-label="$t('pickColor')" tabindex="-1">
            <Icon name="material-symbols:arrow-drop-down-rounded" size="1.5rem" />
          </button>
        </template>
        <div class="cf-pop" @keydown.esc.stop="open = false">
          <v-color-picker
            :model-value="ok ? props.modelValue : '#0059FF'"
            mode="hex"
            :modes="['hex']"
            hide-inputs
            elevation="0"
            width="100%"
            class="cf-picker"
            @update:model-value="onPick"
          />
          <template v-for="g in groups" :key="g.title">
            <p class="cf-group">{{ $t(g.title) }}</p>
            <div class="cf-dots" role="listbox" :aria-label="$t(g.title)">
              <button
                v-for="c in g.colors"
                :key="c"
                type="button"
                role="option"
                :aria-selected="same(c)"
                :aria-label="c"
                :title="c"
                :class="['cf-dot', { 'cf-dot--on': same(c) }]"
                :style="{ background: c, color: textOn(c) }"
                @click="choose(c)"
              >
                <Icon v-if="same(c)" name="material-symbols:check-rounded" size="0.95rem" />
              </button>
            </div>
          </template>
        </div>
      </v-menu>
    </template>
  </v-text-field>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ modelValue: string; label?: string; suggested?: (string | null | undefined)[] }>(), {
  label: "",
  suggested: () => [],
});
const emit = defineEmits<{ "update:modelValue": [value: string] }>();

const open = ref(false);
const ok = computed(() => isHexColor(props.modelValue));
const upper = (c: string) => c.trim().toUpperCase();
const same = (c: string) => ok.value && upper(props.modelValue) == upper(c);
// Text and the check mark stay readable on light and dark colours
const textOn = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.6 ? "#1f2937" : "#ffffff";
};

const used = computed(() => [...new Set(props.suggested.filter((c): c is string => isHexColor(c)).map(upper))]);
const base = computed(() => BASE_COLORS.filter((c) => !used.value.includes(c)));
const groups = computed(() =>
  [
    { title: "usedColors", colors: used.value },
    { title: "baseColors", colors: base.value },
  ].filter((g) => g.colors.length)
);

const onType = (v: string) => emit("update:modelValue", v ?? "");
const onPick = (v: string) => emit("update:modelValue", upper(String(v)).slice(0, 7));
const choose = (c: string) => {
  emit("update:modelValue", upper(c));
  open.value = false;
};
</script>

<style scoped>
.cf :deep(input) {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
.cf-swatch {
  width: 22px;
  height: 22px;
  border: 1px solid var(--color-line-strong);
  border-radius: 6px;
  cursor: pointer;
}
.cf-swatch:focus-visible,
.cf-dot:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
.cf-arrow {
  display: grid;
  place-items: center;
  color: var(--color-text-subtle);
  cursor: pointer;
}
.cf-pop {
  width: 300px;
  max-width: calc(100vw - 32px);
  padding: 12px;
  border: 1px solid var(--color-line);
  border-radius: 12px;
  background: var(--color-surface);
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.16);
}
.cf-picker {
  border-radius: 8px;
}
.cf-group {
  margin: 12px 0 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text-subtle);
}
.cf-dots {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.cf-dot {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid rgba(15, 23, 42, 0.12);
  cursor: pointer;
  transition: transform 0.12s ease;
}
.cf-dot:hover {
  transform: scale(1.1);
}
.cf-dot--on {
  box-shadow: 0 0 0 2px var(--color-surface), 0 0 0 4px var(--color-primary);
}
@media (prefers-reduced-motion: reduce) {
  .cf-dot {
    transition: none;
  }
}
</style>
