import { useTheme } from "vuetify";

// One shared state: app.vue starts it, the switches change it
const mode = ref<ThemeMode>("system");
const deviceDark = ref(false);
let started = false;

export const useThemeMode = () => {
  const theme = useTheme();
  const dark = computed(() => isDarkMode(mode.value, deviceDark.value));

  const apply = () => {
    const name = dark.value ? THEME_DARK_NAME : THEME_NAME;
    if (typeof (theme as any).change == "function") (theme as any).change(name);
    else theme.global.name.value = name;
    document.documentElement.dataset.theme = dark.value ? "dark" : "light";
  };

  const start = () => {
    if (started) return;
    started = true;
    mode.value = readThemeMode(localStorage);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    deviceDark.value = media.matches;
    media.addEventListener("change", (e) => (deviceDark.value = e.matches));
    watch(dark, apply, { immediate: true });
  };

  const setMode = (value: ThemeMode) => {
    mode.value = value;
    localStorage.setItem(THEME_MODE_KEY, value);
  };

  return { mode: readonly(mode), dark, start, setMode };
};
