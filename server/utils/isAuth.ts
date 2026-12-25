import { createError, type H3Event } from "h3";
import { clearAuthSession } from "./authSession";
import { getAccessToken } from "./jwtAuth";

// Always await this: it throws 401 unless the session exists and its JWT is valid
// (refreshed when needed). The access token is then in event.context.accessToken.
export default async function isAuth(event: H3Event): Promise<true> {
  if (!event.context.auth?.USER_NAME || !event.context.authSessionId) {
    throw createError({ statusCode: 401, statusMessage: "Please login" });
  }
  try {
    event.context.accessToken = await getAccessToken(event.context.authSessionId);
  } catch (error: any) {
    if (error.statusCode === 401) await clearAuthSession(event);
    throw error;
  }
  return true;
}
