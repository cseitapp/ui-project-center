import authorize from "../../utils/authorize";
import fetchData from "../../utils/fetchData";
import isAuth from "../../utils/isAuth";
import { callAuthApi, saveAuthTokens, toAuthTokens } from "../../utils/jwtAuth";
import isSendError from "../../utils/isSendError";
import { checkRevoked, projectCenterHeaders, projectCenterUrl } from "../../utils/projectCenter";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  await isAuth(event);

  // Changing your own password ends your JWT session. The JWT endpoint also starts a
  // new one, so the user stays logged in.
  const isOwnPassword =
    body.path === "/api/login/password/change" &&
    String(body.body?.user_name ?? "").toUpperCase() ===
      event.context.auth.USER_NAME.toUpperCase();
  if (isOwnPassword) {
    try {
      const result = await callAuthApi(
        "password/change",
        { password: body.body.password, new_password: body.body.new_password },
        event.context.accessToken,
        event,
      );
      if (result.ERROR_CODE === "00") {
        await saveAuthTokens(event.context.authSessionId, toAuthTokens(result.DATA?.[0]));
      }
      return { ERROR_CODE: result.ERROR_CODE, ERROR_DESC: result.ERROR_DESC, DATA: [] };
    } catch (err: any) {
      return isSendError(event, err);
    }
  }

  const url = projectCenterUrl(body.path);
  const newBody = await authorize(event, body.path, body.body);

  return await fetchData(url, {
    method: "PUT",
    headers: projectCenterHeaders(event),
    body: newBody,
  })
    .then((result: any) => checkRevoked(event, result))
    .catch((err: any) => {
      return isSendError(event, err);
    });
});
