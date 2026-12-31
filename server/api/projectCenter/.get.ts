import authorize from "../../utils/authorize";
import fetchData from "../../utils/fetchData";
import isAuth from "../../utils/isAuth";
import isSendError from "../../utils/isSendError";
import { checkRevoked, projectCenterHeaders, projectCenterUrl } from "../../utils/projectCenter";

export default defineEventHandler(async (event) => {
  const body: any = await getQuery(event);

  await isAuth(event);

  const url = projectCenterUrl(body.path);
  const newBody = await authorize(event, body.path, JSON.parse(body.body || "{}"));

  return await fetchData(url, {
    method: "GET",
    headers: projectCenterHeaders(event),
    body: newBody,
  })
    .then((result: any) => checkRevoked(event, result))
    .catch((err: any) => {
      return isSendError(event, err);
    });
});
