// import this after install `@mdi/font` package
import "@mdi/font/css/materialdesignicons.css";
// @ts-ignore
import "vuetify/styles";
import { createVuetify } from "vuetify";
import { VDateInput } from "vuetify/labs/VDateInput";
import { VFileUpload } from "vuetify/labs/VFileUpload";

export default defineNuxtPlugin((app) => {

  const vuetify = createVuetify({
    // ... your configuration
    components: {
      VDateInput,
      VFileUpload,
    },
    ssr: false,
    theme: {
      defaultTheme: THEME_NAME,
      themes: {
        [THEME_NAME]: { dark: false, colors: THEME_COLORS },
        [THEME_DARK_NAME]: { dark: true, colors: THEME_DARK_COLORS },
      },
    },
    defaults: {
      VTextField: {
        color: "primary",
      },
      VTextarea: {
        color: "primary",
      },
    },
  });
  app.vueApp.use(vuetify);
});
