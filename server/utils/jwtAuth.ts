import { createError, getHeader, getRequestIP, type H3Event } from "h3";
import { getAuthSessionStore } from "./authSessionStore";
import config from "./config";
import fetchData from "./fetchData";

// CSE Community JWTs. They stay in the server session store: the browser only
// holds the sealed session cookie and never sees a token.
export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  accessExpiresAt: number;
};

type UpstreamResponse = {
  ERROR_CODE: string;
  ERROR_DESC: string;
  DATA: Record<string, any>[];
};

// Refresh a little early so a token does not expire on its way to the API
const EXPIRY_MARGIN_MS = 60_000;

// /api/auth/refresh codes that end the session (database/jwt/03_auth_procedures.sql).
// Any other code (06 = just refreshed, 99 / DB errors) is temporary.
const SESSION_ENDED = ["01", "03", "04", "05"];

export async function callAuthApi(
  path: string,
  body: Record<string, unknown>,
  accessToken?: string,
  event?: H3Event,
): Promise<UpstreamResponse> {
  // The API records the user's address with the session, not the address of this server
  const clientIp = event && (getHeader(event, "x-forwarded-for") || getRequestIP(event));
  // ...and the user's browser, shown with the session on the Session page
  const clientUa = event && getHeader(event, "user-agent");
  return (await fetchData(`${config().projectCenterPath}/api/auth/${path}`, {
    method: "POST",
    headers: {
      "x-api-key": config().projectCenterApiKey,
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(clientIp ? { "X-Forwarded-For": clientIp } : {}),
      ...(clientUa ? { "X-Client-User-Agent": clientUa.slice(0, 300) } : {}),
    },
    body,
  })) as UpstreamResponse;
}

export function toAuthTokens(data: Record<string, any> | undefined): AuthTokens {
  const seconds = Number(data?.EXPIRES_IN);
  if (!data?.ACCESS_TOKEN || !data?.REFRESH_TOKEN || !(seconds > 0)) {
    throw createError({ statusCode: 502, statusMessage: "Invalid token response" });
  }
  return {
    accessToken: data.ACCESS_TOKEN,
    refreshToken: data.REFRESH_TOKEN,
    accessExpiresAt: Date.now() + seconds * 1000,
  };
}

const sessionEnded = () =>
  createError({ statusCode: 401, statusMessage: "Please login" });

export async function saveAuthTokens(sessionId: string, tokens: AuthTokens) {
  const store = getAuthSessionStore();
  // Read again: a logout may have removed the session in the meantime
  const record = await store.get(sessionId);
  if (!record) throw sessionEnded();
  const ttlSeconds = (record.expiresAt - Date.now()) / 1000;
  await store.set(sessionId, { ...record, tokens }, ttlSeconds);
}

async function loadAccessToken(sessionId: string): Promise<string> {
  const record = await getAuthSessionStore().get(sessionId);
  if (!record?.tokens) throw sessionEnded();
  if (record.tokens.accessExpiresAt - EXPIRY_MARGIN_MS > Date.now()) {
    return record.tokens.accessToken;
  }

  let result: UpstreamResponse;
  try {
    result = await callAuthApi("refresh", { refresh_token: record.tokens.refreshToken });
  } catch {
    throw createError({ statusCode: 503, statusMessage: "Unable to verify session" });
  }
  if (SESSION_ENDED.includes(result.ERROR_CODE)) throw sessionEnded();
  if (result.ERROR_CODE !== "00") {
    throw createError({ statusCode: 503, statusMessage: "Unable to verify session" });
  }
  const tokens = toAuthTokens(result.DATA?.[0]);
  await saveAuthTokens(sessionId, tokens);
  return tokens.accessToken;
}

// A refresh token works once and reuse revokes the session, so parallel requests
// of one session must share a single refresh.
const pending = new Map<string, Promise<string>>();

export function getAccessToken(sessionId: string): Promise<string> {
  const running = pending.get(sessionId);
  if (running) return running;
  const request = loadAccessToken(sessionId).finally(() => pending.delete(sessionId));
  pending.set(sessionId, request);
  return request;
}
