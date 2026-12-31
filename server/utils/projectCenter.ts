import { createError, type H3Event } from "h3";
import { clearAuthSession } from "./authSession";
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

// An admin may end this session. Project Center then answers 401 inside a 200, so end
// it here too and answer 401: the browser goes to login.
export async function checkRevoked(event: H3Event, result: any) {
  if (result?.ERROR_CODE === "401" && result?.ERROR_DESC === "Session revoked") {
    await clearAuthSession(event);
    throw createError({ statusCode: 401, statusMessage: "Session revoked" });
  }
  return result;
}
