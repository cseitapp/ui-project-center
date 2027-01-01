// https://nuxt.com/docs/api/configuration/nuxt-config
import vuetify, { transformAssetUrls } from "vite-plugin-vuetify";
import pkg from "./package.json";
export default defineNuxtConfig({
  compatibilityDate: "2025-08-08",
  devtools: { enabled: true },
  ssr: false,
  experimental: {
    renderJsonPayloads: false,
  },
  app: {
    head: {
      charset: "utf-8",
      viewport: "width=device-width, initial-scale=1",
      title: "CSE Community",
      script: [
        { src: "/js/particles.min.js" },
        // Dark mode before the app starts, so the page does not flash white (see utils/themeMode.ts)
        {
          innerHTML:
            'try{var m=localStorage.getItem("themeMode");if(m==="dark"||(m!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.dataset.theme="dark"}catch(e){}',
        },
      ],

      link: [{ rel: "icon", type: "image/x-icon", href: "/cse.ico" }],
    },
  },
  //VUETIFY
  build: {
    transpile: ["vuetify"],
  },

  modules: [
    (_options, nuxt) => {
      nuxt.hooks.hook("vite:extendConfig", (config) => {
        // @ts-expect-error
        config.plugins.push(vuetify({ autoImport: true }));
      });
    },
    //...
    ["@pinia/nuxt", { autoImports: ["defineStore"] }],
    "@nuxt/icon",
  ],
  vite: {
    vue: {
      template: {
        transformAssetUrls,
      },
    },
  },

  imports: {
    dirs: ["types", "stores", "services", "constants"],
  },

  runtimeConfig: {
    projectCenterPath: process.env.PROJECT_CENTER_PATH,
    projectCenterApiKey: process.env.PROJECT_CENTER_X_API_KEY,
    projectID: process.env.PROJECT_ID,
    //key
    authUserKey: process.env.AUTH_USER_KEY,
    authCookieKey: process.env.AUTH_COOKIE_KEY,
    legacyAuthCookieName: process.env.AUTH_COOKIE_NAME,
    sessionPassword: "",
    authCookieName: "community-session",
    cookieLife: process.env.COOKIE_LIFT,
    allowOrigin:process.env.ALLOW_ORIGIN,
    domain:process.env.DOMAIN,

    public: {
      clientVersion: pkg.version,
      projectID: process.env.PROJECT_ID,
      //server
      serverProjectCenter: "/api/projectCenter",
      menukey: process.env.MENU_KEY,
      currentMenukey: process.env.CURRENT_MENU_KEY,
      langKey: process.env.LANG_KEY,
    },
  },
  css: [
    "@/assets/css/tokens.css",
    "@/assets/css/base.css",
    "@/assets/css/vuetify.css",
  ],
});
