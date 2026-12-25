import config from "../../utils/config";
import authorize from "../../utils/authorize";
import fetchData from "../../utils/fetchData";
import isAuth from "../../utils/isAuth";
import isSendError from "../../utils/isSendError";
import { projectCenterHeaders } from "../../utils/projectCenter";

export default defineEventHandler(async (event) => {
  await isAuth(event);

  const body: any = await readMultipartFormData(event);
  var formData = new FormData();
  body.forEach((element: any) => {
    if (element.name == "files") {
      const blob = new Blob([element.data], {
        type: element.type,
      });
      formData.append(element.name, blob, element.filename);
    } else {
      //string value
      var str = Buffer.from(element.data);
      formData.append(element.name, str.toString());
    }
  });

  await authorize(event, "/api/files/upload", { path: formData.get("path") });

  return await fetchData(config().projectCenterPath + "/api/files/upload", {
    method: "POST",
    headers: projectCenterHeaders(event),
    body: formData,
  })
    .then(async (result: any) => {
      return result;
    })
    .catch((err: any) => {
      return isSendError(event, err);
    });
});
