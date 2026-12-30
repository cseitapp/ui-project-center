import { createError, type H3Event } from "h3";
import config from "./config";
import { projectCenterHeaders } from "./projectCenter";

// A path on the file server. Every part is one folder or file name: anything that could
// lead to another folder is refused.
export function filePath(...parts: string[]): string {
  if (parts.length === 0) {
    throw createError({ statusCode: 400, statusMessage: "Invalid path" });
  }
  for (const part of parts) {
    if (!part || part === "." || part === ".." || /[\/\\\u0000-\u001f]/.test(part)) {
      throw createError({ statusCode: 400, statusMessage: "Invalid path" });
    }
  }
  return "/" + parts.join("/");
}

// Fetches a file through the Project Center API with the user's token; call after
// isAuth(event). The API answers a file it cannot give with JSON instead of the file.
export async function downloadFile(event: H3Event, path: string): Promise<Blob> {
  const file: any = await $fetch(config().projectCenterPath + "/api/files/download", {
    method: "GET",
    headers: projectCenterHeaders(event),
    params: { path },
    responseType: "blob",
    signal: AbortSignal.timeout(20000),
  });
  if (file instanceof Blob && file.type.toLowerCase().startsWith("application/json")) {
    const answer = JSON.parse(await file.text());
    throw createError({
      statusCode: answer.ERROR_CODE == "DLF" ? 404 : 502,
      statusMessage: answer.ERROR_DESC || "File not found",
    });
  }
  return file;
}
