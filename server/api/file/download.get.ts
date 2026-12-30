import { setHeader } from "h3";
import { downloadFile, filePath } from "../../utils/downloadFile";
import isAuth from "../../utils/isAuth";
import isSendError from "../../utils/isSendError";

// Opens an uploaded document: GET /api/file/download?path=/<project>/<folder>/<file>
// Images and PDFs open in the tab; anything else is saved, so an uploaded HTML page can
// never run with the rights of whoever opens it.
export default defineEventHandler(async (event) => {
  await isAuth(event);
  try {
    const parts = String(getQuery(event).path ?? "").split("/").filter(Boolean);
    const file = await downloadFile(event, filePath(...parts));
    const type = file.type.toLowerCase();
    const opens = type === "application/pdf" || (type.startsWith("image/") && type !== "image/svg+xml");
    setHeader(event, "X-Content-Type-Options", "nosniff");
    setHeader(event, "Cache-Control", "private, no-store");
    if (!opens) {
      setHeader(event, "Content-Security-Policy", "default-src 'none'; sandbox");
      setHeader(
        event,
        "Content-Disposition",
        `attachment; filename*=UTF-8''${encodeURIComponent(parts[parts.length - 1])}`
      );
    }
    return file;
  } catch (err: any) {
    return isSendError(event, err);
  }
});
