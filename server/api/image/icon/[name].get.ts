import config from "../../../utils/config";
import { filePath } from "../../../utils/downloadFile";
import isAuth from "../../../utils/isAuth";
import sendImage from "../../../utils/sendImage";

export default defineEventHandler(async (event) => {
  await isAuth(event);

  const name = getRouterParam(event, "name", { decode: true }) ?? "";
  const path = filePath(String(config().projectID), "FILE_ICON", name);

  return sendImage(event, path);
});
