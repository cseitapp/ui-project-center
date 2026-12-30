import { createError, setHeader, type H3Event } from "h3";
import { downloadFile } from "./downloadFile";
import isSendError from "./isSendError";

// Passes an image of the file server on to the browser; call after isAuth(event). Only
// images: an uploaded HTML page would run here with the rights of whoever opens it. An
// SVG can hold a script too, which the policy below stops when it is opened as a page.
export default async function sendImage(event: H3Event, path: string) {
  try {
    const file: any = await downloadFile(event, path);
    if (!(file instanceof Blob) || !file.type.toLowerCase().startsWith("image/")) {
      throw createError({ statusCode: 415, statusMessage: "Not an image" });
    }
    setHeader(event, "X-Content-Type-Options", "nosniff");
    setHeader(event, "Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; sandbox");
    return file;
  } catch (err: any) {
    return isSendError(event, err);
  }
}
