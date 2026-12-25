import fileUrl from "../../../utils/fileUrl";
import isAuth from "../../../utils/isAuth";
import sendImage from "../../../utils/sendImage";

export default defineEventHandler(async (event) => {
  await isAuth(event);

  const url = fileUrl("PROFILE", getRouterParam(event, "name", { decode: true }) ?? "");

  return sendImage(event, url);
});
