// Fixed codes the API uses, with the text, color and icon each one is shown with.
// Lists that hold translated text are functions, so they follow the current language.

export const ACTION_CODE = {
  INSERT: "INSERT",
  UPDATE: "UPDATE",
  DELETE: "DELETE",
};

export const WEEKEND_CODE = {
  SAT: "SAT",
  SUN: "SUN",
};

export const PROTOCOL_CODE = {
  HTTPS: "HTTPS",
  HTTP: "HTTP",
};

// Where a system is deployed (PROJECT_DEPLOY.DEPLOY_TYPE / ENV)
export const DEPLOY_TYPES: CodeAndTextModel[] = [
  { CODE: "UI", TEXT: "UI", CLASS: "", ICON: "material-symbols:web-outline-rounded" },
  { CODE: "API", TEXT: "API", CLASS: "", ICON: "mdi:api" },
  { CODE: "DB", TEXT: "Database", CLASS: "", ICON: "material-symbols:database-outline" },
  { CODE: "ANDROID", TEXT: "Android", CLASS: "", ICON: "material-symbols:android" },
  { CODE: "IOS", TEXT: "iOS", CLASS: "", ICON: "ic:baseline-apple" },
  { CODE: "OTHER", TEXT: "Other", CLASS: "", ICON: "material-symbols:deployed-code-outline" },
];
export const MOBILE_DEPLOY_TYPES = ["ANDROID", "IOS"];

export const DEPLOY_ENVS: CodeAndTextModel[] = [
  { CODE: "PROD", TEXT: "PROD", CLASS: "text-success" },
  { CODE: "UAT", TEXT: "UAT", CLASS: "text-warning" },
  { CODE: "DEV", TEXT: "DEV", CLASS: "text-info" },
];

export const PROJECT_TYPES: CodeAndTextModel[] = [
  { CODE: "W", TEXT: "Website", CLASS: "text-info", ICON: "gg:website" },
  { CODE: "A", TEXT: "Mobile App", CLASS: "text-warning", ICON: "carbon:application-mobile" },
  { CODE: "S", TEXT: "API Service", CLASS: "text-error", ICON: "mdi:api" },
];

const t = (key: string): string => appContext().$t(key);

export const projectManagerTypes = (): CodeAndTextModel[] => [
  { CODE: "D", TEXT: t("developer"), CLASS: "text-warning", ICON: "hugeicons:phone-developer-mode" },
  { CODE: "S", TEXT: t("assistant"), CLASS: "text-info", ICON: "streamline:customer-support-1" },
  // BRANCH_MANAGER (app/utils/branch.ts): resets the people of their branch in that system
  { CODE: "B", TEXT: t("branchManager"), CLASS: "text-success", ICON: "material-symbols:location-away-outline-rounded" },
];

export const projectStatuses = (): CodeAndTextModel[] => [
  { CODE: "D", TEXT: t("underDevelopment"), CLASS: "text-warning", ICON: "typcn:code-outline" },
  { CODE: "T", TEXT: t("testing"), CLASS: "text-info", ICON: "streamline-ultimate:ab-testing-monitors" },
  { CODE: "A", TEXT: t("Active"), CLASS: "text-success", ICON: "solar:check-read-bold" },
  { CODE: "U", TEXT: t("Unactive"), CLASS: "text-error", ICON: "solar:close-square-broken" },
];

// Status stored as a letter (A/U)
export const activeStatuses = (): CodeAndTextModel[] => [
  { CODE: "A", TEXT: t("Active"), CLASS: "text-success" },
  { CODE: "U", TEXT: t("Unactive"), CLASS: "text-error" },
];

// Status stored as a number (1/0)
export const activeNumberStatuses = (): CodeAndTextModel[] => [
  { CODE: "1", TEXT: t("Active"), CLASS: "text-success" },
  { CODE: "0", TEXT: t("Unactive"), CLASS: "text-error" },
];

// localStorage key for the chosen language ("la" or "en")
export const LOCALE_STORAGE_KEY = "locale";
