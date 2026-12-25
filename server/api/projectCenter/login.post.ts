import config from "../../utils/config";
import { createAuthSession } from "../../utils/authSession";
import isSendError from "../../utils/isSendError";
import { callAuthApi, toAuthTokens } from "../../utils/jwtAuth";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  return await callAuthApi("login", {
    project_id: config().projectID,
    user_name: body.userName,
    password: body.password,
  }, undefined, event)
    .then(async (res) => {
      if (res.ERROR_CODE == "00") {
        const profile = await createAuthSession(
          event,
          res.DATA[0],
          toAuthTokens(res.DATA[0]),
        );
        return {
          ERROR_CODE: res.ERROR_CODE,
          ERROR_DESC: res.ERROR_DESC,
          DATA: [profile],
        };
      }
      return {
        ERROR_CODE: res.ERROR_CODE,
        ERROR_DESC: res.ERROR_DESC,
        DATA: [],
      };
    })
    .catch((err: any) => {
      return isSendError(event, err);
    });
});
