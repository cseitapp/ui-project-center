import authorize from "../../utils/authorize";
import fetchData from "../../utils/fetchData";
import isAuth from "../../utils/isAuth";
import isSendError from "../../utils/isSendError";
import { projectCenterHeaders, projectCenterUrl } from "../../utils/projectCenter";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  await isAuth(event);

  const url = projectCenterUrl(body.path);
  const newBody = await authorize(event, body.path, body.body);

  return await fetchData(url, {
    method: "POST",
    headers: projectCenterHeaders(event),
    body: newBody,
  })
    .then(async (result: any) => {
  
      return result;
    })
    .catch((err: any) => {
      return isSendError(event, err);
    });
});
