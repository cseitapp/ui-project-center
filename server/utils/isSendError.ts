import { createError, H3Event, isError, sendError } from "h3";

// 401 is only for an ended session (the browser then goes to login), so a failure of
// Project Center is answered as 502 / 504.
export default function (event: H3Event, err: any) {
  if (isError(err)) return sendError(event, err);
  const isTimeout = err?.cause?.name === "TimeoutError" || err?.name === "TimeoutError";
  sendError(
    event,
    createError({
      statusCode: isTimeout ? 504 : 502,
      statusMessage: isTimeout ? "Timeout" : err?.message,
    })
  );
}
