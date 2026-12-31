<template>
  <!-- Copies a text; the icon turns into a tick for a moment and a screen reader hears "Copied" -->
  <v-btn
    icon=""
    variant="text"
    :size="props.size"
    :density="props.density"
    class="copy-btn"
    :class="{ 'copy-btn--done': done }"
    :aria-label="props.label || $t('copyText')"
    :title="done ? $t('copied') : props.label || $t('copyText')"
    @click.stop.prevent="onCopy"
  >
    <Icon :name="done ? 'material-symbols:check-rounded' : props.icon" :size="props.iconSize" />
    <span class="sr-only" aria-live="polite">{{ done ? $t("copied") : "" }}</span>
  </v-btn>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    text: string;
    label?: string;
    icon?: string;
    size?: string;
    iconSize?: string;
    density?: "default" | "comfortable" | "compact";
  }>(),
  { icon: "material-symbols:content-copy-outline-rounded", size: "x-small", iconSize: "1rem", density: "comfortable" }
);

const nuxtApp: any = useNuxtApp();
const done = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

// navigator.clipboard only exists on https and localhost; internal http servers use the old way
const copy = async (text: string) => {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  return ok;
};

const onCopy = async () => {
  let ok = false;
  try {
    ok = await copy(props.text);
  } catch {
    ok = false;
  }
  if (!ok) return nuxtApp.$openAlert("E", nuxtApp.$t("copyFailed"));
  done.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => (done.value = false), 1600);
};
onBeforeUnmount(() => clearTimeout(timer));
</script>

<style scoped>
.copy-btn {
  color: var(--color-text-subtle);
}
.copy-btn:hover {
  color: var(--color-primary);
}
.copy-btn--done {
  color: rgb(var(--v-theme-success)) !important;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
