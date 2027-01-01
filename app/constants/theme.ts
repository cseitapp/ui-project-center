// The app's colors. Vuetify's theme takes them from here; assets/css/tokens.css holds the
// same values for plain CSS (tests/theme.test.mjs keeps the two in step).
export const THEME_NAME = "cseLight";

export const THEME_COLORS = {
  background: "#FFFFFF",
  primary: "#2b6ba0",
  "primary-dark": "#08437d",
  secondary: "#9e9e9e",
  info: "#2196f3",
  warning: "#edba02",
  error: "#E02B20",
  success: "#08a246",
  "surface-page": "#f5f7f9",
  line: "#e3e8ed",
};

// Dark mode. assets/css/tokens.css repeats these under :root[data-theme="dark"]
// (tests/theme.test.mjs checks that too). Primary is lighter than in light mode so
// it still reads as text on the dark surface, while white text on it stays legible.
export const THEME_DARK_NAME = "cseDark";

export const THEME_DARK_COLORS = {
  background: "#0f1720",
  surface: "#17212b",
  primary: "#3d85c6",
  "primary-dark": "#2b6ba0",
  secondary: "#7d8996",
  info: "#4aa8f0",
  warning: "#f0c33c",
  error: "#f26b5e",
  success: "#3cc479",
  "surface-page": "#0f1720",
  line: "#2a3744",
};
