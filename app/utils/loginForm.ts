// The sign-in form: the remembered employee id and the message shown under the form.
// Only the id is ever kept; the password never touches storage.
export const REMEMBERED_ID_KEY = "login.employeeId";

interface KeyStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const readRememberedId = (store: KeyStore): string => (store.getItem(REMEMBERED_ID_KEY) ?? "").trim();

// Keeps the id when asked, and forgets any kept id when not
export const keepRememberedId = (store: KeyStore, id: string, remember: boolean) => {
  const clean = (id ?? "").trim();
  if (remember && clean) store.setItem(REMEMBERED_ID_KEY, clean);
  else store.removeItem(REMEMBERED_ID_KEY);
};

export interface LoginMessage {
  text: string;
  code: string;
}

// What to say when sign-in fails: the API's own words and code when it answered,
// otherwise that the server could not be reached (the fallback texts come translated)
export const loginMessage = (
  outcome: { ERROR_CODE?: string; ERROR_DESC?: string } | null | undefined,
  texts: { failed: string; unreachable: string }
): LoginMessage => {
  if (!outcome || !outcome.ERROR_CODE) return { text: texts.unreachable, code: "" };
  const desc = (outcome.ERROR_DESC ?? "").trim();
  return { text: desc || texts.failed, code: outcome.ERROR_CODE };
};
