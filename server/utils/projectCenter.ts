import { createError, type H3Event } from "h3";
import config from "./config";

// URL for a path sent by the browser. Plain /api/... paths only. /api/auth/* is refused:
// it answers with tokens, which must not reach the browser.
export function projectCenterUrl(path: unknown): string {
  if (
    typeof path !== "string" ||
    !/^\/api(\/[\w-]+)+$/.test(path) ||
    /^\/api\/auth(\/|$)/i.test(path)
  ) {
    throw createError({ statusCode: 400, statusMessage: "Invalid path" });
  }
  return config().projectCenterPath + path;
}

// Call after isAuth(event)
export function projectCenterHeaders(event: H3Event) {
  return {
    "x-api-key": config().projectCenterApiKey,
    Authorization: `Bearer ${event.context.accessToken}`,
  };
}
