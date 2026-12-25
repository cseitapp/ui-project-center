import { defineEventHandler, setHeader } from "h3";
import isAuth from "../utils/isAuth";

export default defineEventHandler(async (event) => {
  setHeader(event, "Cache-Control", "no-store");
  await isAuth(event);

  return {
    message: "User authenticated",
    status: true,
    user: event.context.auth.USER_NAME,
  };
});
