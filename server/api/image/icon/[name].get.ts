import config from "../../../utils/config";
import fileUrl from "../../../utils/fileUrl";
import isAuth from "../../../utils/isAuth";
import sendImage from "../../../utils/sendImage";

export default defineEventHandler(async (event) => {
  await isAuth(event);

  const name = getRouterParam(event, "name", { decode: true }) ?? "";
  const url = fileUrl(String(config().projectID), "FILE_ICON", name);

  return sendImage(event, url);
});
