import { useI18n } from "vue-i18n";

// Names and filtering for the org pick dialogs: English name when the page is in English
export function useOrgPick() {
  const { locale } = useI18n();
  const label = (la?: string, en?: string) => (locale.value == "en" ? en || la : la) ?? "";
  const matches = (query: string | null | undefined, ...names: (string | undefined)[]) => {
    const q = (query ?? "").trim().toLowerCase();
    return !q || names.some((n) => (n ?? "").toLowerCase().includes(q));
  };
  return { label, matches };
}
