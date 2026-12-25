import { createError } from "h3";
import config from "./config";

// Address of a file on the file server. Every part is one folder or file name: anything
// that could lead to another folder is refused, the rest is encoded.
export default function fileUrl(...parts: string[]): string {
  for (const part of parts) {
    if (!part || part === "." || part === ".." || /[\/\\\u0000-\u001f]/.test(part)) {
      throw createError({ statusCode: 400, statusMessage: "Invalid path" });
    }
  }
  return [config().filePath, ...parts.map(encodeURIComponent)].join("/");
}
