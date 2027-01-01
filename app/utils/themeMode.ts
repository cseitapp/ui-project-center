// Light, dark, or whatever the device uses. The choice lives in the browser only, like
// the language; nuxt.config's early script reads the same key so the page never flashes.
export type ThemeMode = "light" | "dark" | "system";

export const THEME_MODE_KEY = "themeMode";
export const THEME_MODES: ThemeMode[] = ["light", "dark", "system"];

export const readThemeMode = (store: { getItem(key: string): string | null }): ThemeMode => {
  const v = store.getItem(THEME_MODE_KEY);
  return THEME_MODES.includes(v as ThemeMode) ? (v as ThemeMode) : "system";
};

export const isDarkMode = (mode: ThemeMode, deviceDark: boolean) => mode == "dark" || (mode == "system" && deviceDark);
