import fileUrl from "../../../utils/fileUrl";
import isAuth from "../../../utils/isAuth";
import sendImage from "../../../utils/sendImage";

export default defineEventHandler(async (event) => {
  await isAuth(event);

  // Menu icons only: "/<project>/MENU/<menu id>/<file>"
  const parts = String(getQuery(event).filePath ?? "").split("/").filter(Boolean);
  if (parts.length < 3 || parts[1] !== "MENU") {
    throw createError({ statusCode: 400, statusMessage: "Invalid path" });
  }
  const url = fileUrl(...parts);

  return sendImage(event, url);
});
