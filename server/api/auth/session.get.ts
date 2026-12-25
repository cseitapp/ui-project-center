import { defineEventHandler, setHeader } from "h3";
import isAuth from "../../utils/isAuth";

export default defineEventHandler(async (event) => {
  setHeader(event, "Cache-Control", "no-store");
  await isAuth(event);
  return event.context.auth;
});
