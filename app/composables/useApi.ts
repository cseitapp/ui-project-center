// Every store reaches the Project Center API through these helpers. They go through
// $apiFetch (plugins/apiError.ts), which closes the loading overlay and tells the user when
// a call fails. A failed call rejects with a message string, which is what the pages expect.

let boundApp: any = null;

// After an await, useNuxtApp() can no longer find the app, so plugins/appContext.ts keeps
// a reference to it when the app starts.
export const bindNuxtApp = (nuxtApp: any) => {
  boundApp = nuxtApp;
};

export const appContext = (): any => boundApp ?? useNuxtApp();

const send = async (url: string, options: object): Promise<ResponseModel> => {
  const app = appContext();
  let result: any;
  try {
    result = await app.$apiFetch(url, options);
  } catch (err: any) {
    throw err?.message;
  }
  try {
    ResponseModelConvert.toResponseModel(JSON.stringify(result));
  } catch {
    throw app.$t("somthingWrong");
  }
  return result;
};

// The UI server forwards { path, body } to the Project Center API: in the query for GET,
// in the request body otherwise
const request = (method: "GET" | "POST" | "PUT", path: string, body?: unknown) => {
  const payload = { path, body };
  return send(
    appContext().$env.serverProjectCenter,
    method === "GET" ? { method, params: payload } : { method, body: payload }
  );
};

export const apiGet = (path: string, body?: unknown) => request("GET", path, body);
export const apiPost = (path: string, body?: unknown) => request("POST", path, body);
export const apiPut = (path: string, body?: unknown) => request("PUT", path, body);

// Sends a file form to a UI server route (not through the proxy)
export const apiUpload = (url: string, form: FormData) =>
  send(url, { method: "POST", body: form });

// The rows of a successful answer, or none
export const dataOf = <T = any>(result: ResponseModel): T[] =>
  result.ERROR_CODE == "00" ? result.DATA : [];
