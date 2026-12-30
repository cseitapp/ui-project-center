import { filePath } from "../../../utils/downloadFile";
import isAuth from "../../../utils/isAuth";
import sendImage from "../../../utils/sendImage";

export default defineEventHandler(async (event) => {
  await isAuth(event);

  const path = filePath("PROFILE", getRouterParam(event, "name", { decode: true }) ?? "");

  return sendImage(event, path);
});
