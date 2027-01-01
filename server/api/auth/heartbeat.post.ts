import { createError, defineEventHandler, setHeader } from "h3";
import isAuth from "../../utils/isAuth";
import { callAuthApi } from "../../utils/jwtAuth";

// The page is open: tells the API this session is in use (who is online, Session page).
// 401 when the session has ended, so the page stops sending. Any other problem is not the
// page's business: it answers ok = false and the page tries again later.
export default defineEventHandler(async (event) => {
  setHeader(event, "Cache-Control", "no-store");
  await isAuth(event);
  try {
    const result = await callAuthApi("heartbeat", {}, event.context.accessToken, event);
    if (result.ERROR_CODE === "03") throw createError({ statusCode: 401, statusMessage: "Please login" });
    return { ok: result.ERROR_CODE === "00" };
  } catch (error: any) {
    if (error?.statusCode === 401) throw error;
    return { ok: false };
  }
});
