<template>
  <!-- The icon of a system: type an Iconify name, pick one of the suggested icons, or search Iconify -->
  <div class="ip">
    <v-text-field
      v-model.trim="name"
      :label="$t('iconName')"
      :hint="$t('iconHint')"
      persistent-hint
      placeholder="gg:website"
      variant="outlined"
      density="comfortable"
      rounded="lg"
      color="primary"
      maxlength="100"
      :error-messages="name && !isIconName(name) ? $t('iconNameInvalid') : ''"
    >
      <template #prepend-inner>
        <Icon :name="preview" size="1.25rem" class="ip__preview" />
      </template>
      <template #append-inner>
        <v-btn
          variant="text"
          size="small"
          rounded="lg"
          class="text-none ip__toggle"
          :aria-expanded="open"
          aria-controls="icon-picker-panel"
          @click="open = !open"
        >
          {{ open ? $t("hideIcons") : $t("chooseIcon") }}
        </v-btn>
      </template>
    </v-text-field>

    <div v-if="open" id="icon-picker-panel" class="ip__panel">
      <v-text-field
        v-model="query"
        class="ip__search"
        variant="outlined"
        density="compact"
        rounded="lg"
        color="primary"
        hide-details
        clearable
        :placeholder="$t('searchIcons')"
        :aria-label="$t('searchIcons')"
      >
        <template #prepend-inner>
          <Icon name="material-symbols:search-rounded" size="1.2rem" class="ip__muted" />
        </template>
      </v-text-field>

      <p class="ip__label" aria-live="polite">
        <template v-if="!q">{{ $t("suggestedIcons") }}</template>
        <template v-else-if="searching">{{ $t("searchingIcons") }}</template>
        <template v-else-if="failed">{{ $t("iconSearchFailed") }}</template>
        <template v-else>{{ $t("iconResults", { n: results.length }, results.length) }}</template>
      </p>
      <div class="ip__grid" role="listbox" :aria-label="$t('chooseIcon')">
        <button
          v-for="icon in shown"
          :key="icon"
          type="button"
          role="option"
          :aria-selected="icon == name"
          :class="['ip__cell', { 'ip__cell--on': icon == name }]"
          :title="icon"
          @click="pick(icon)"
        >
          <Icon :name="icon" size="1.4rem" />
          <span class="d-sr-only">{{ icon }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ used: (string | null | undefined)[] }>();
const name = defineModel<string>({ default: "" });

const open = ref(false);
const query = ref("");
const results = ref<string[]>([]);
const searching = ref(false);
const failed = ref(false);

const preview = computed(() => (isIconName(name.value) ? name.value : "gg:website"));
const suggested = computed(() => iconChoices(props.used, SYSTEM_ICONS));
const q = computed(() => (query.value ?? "").trim());
const shown = computed(() => (q.value ? results.value : suggested.value));

const pick = (icon: string) => {
  name.value = icon;
};

// Iconify search, after a short pause in typing. A failure (no internet) leaves typing the name.
let timer: ReturnType<typeof setTimeout> | undefined;
let asked = 0;
watch(q, (text) => {
  clearTimeout(timer);
  failed.value = false;
  if (!text) {
    results.value = [];
    searching.value = false;
    return;
  }
  searching.value = true;
  timer = setTimeout(async () => {
    const mine = ++asked;
    try {
      const res: any = await $fetch("https://api.iconify.design/search", {
        query: { query: text, limit: 64 },
        timeout: 8000,
      });
      if (mine != asked) return;
      results.value = Array.isArray(res?.icons) ? res.icons.filter(isIconName) : [];
    } catch {
      if (mine != asked) return;
      results.value = [];
      failed.value = true;
    }
    searching.value = false;
  }, 350);
});
onBeforeUnmount(() => clearTimeout(timer));
</script>

<style scoped>
.ip__preview {
  color: var(--color-primary);
}
.ip__toggle {
  color: var(--color-primary);
  font-weight: 600;
}
.ip__panel {
  margin-top: 8px;
  padding: 12px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface-page);
}
.ip__search {
  max-width: 360px;
}
.ip__muted {
  color: var(--color-text-subtle);
}
.ip__label {
  margin: 10px 0 8px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.ip__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
  gap: 6px;
  max-height: 212px;
  overflow-y: auto;
}
.ip__cell {
  display: grid;
  place-items: center;
  height: 44px;
  border: 1px solid var(--color-line);
  border-radius: 8px;
  background: var(--color-surface);
  color: var(--color-text-strong);
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.ip__cell:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.ip__cell:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
.ip__cell--on {
  border-color: var(--color-primary);
  background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface));
  color: var(--color-primary);
}
</style>
