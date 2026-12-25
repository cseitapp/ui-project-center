import { defineEventHandler } from "h3";
import { clearAuthSession } from "../../utils/authSession";
import { callAuthApi } from "../../utils/jwtAuth";

export default defineEventHandler(async (event) => {
  const accessToken = event.context.authSession?.tokens?.accessToken;
  await clearAuthSession(event);
  // The local session is already gone, so an API failure must not fail the logout.
  // The API accepts an expired access token here.
  if (accessToken) {
    try {
      const result = await callAuthApi("logout", {}, accessToken);
      if (result.ERROR_CODE !== "00") {
        console.warn("[AUTH] JWT session not revoked:", result.ERROR_CODE);
      }
    } catch {
      console.warn("[AUTH] JWT session not revoked: API unavailable");
    }
  }
  return { message: "Logged out" };
});
