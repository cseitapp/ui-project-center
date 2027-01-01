// One login of a person to a system (TB_AUTH_SESSION, via GET_AUTH_SESSIONS)
export interface SessionModel {
  SESSION_ID: string;
  USER_ROLE_ID: number;
  USER_NAME: string;
  FULL_NAME_LA: string | null;
  FULL_NAME_EN: string | null;
  ROLE_ID: number;
  ROLE_NAME_LA: string;
  ROLE_NAME_EN: string | null;
  ROLE_CODE: string;
  IP_ADDRESS: string | null;
  // Browser or app that logged in (database/auth_session/03); missing before that
  USER_AGENT?: string | null;
  CREATED_AT: string;
  LAST_REFRESH_AT: string | null;
  EXPIRE_AT: string;
  // A = in use, R = ended (logout, revoked), E = expired
  SESSION_STATUS: "A" | "R" | "E";
  REVOKED_AT: string | null;
  REVOKED_BY: string | null;
  REVOKE_REASON: string | null;
  TOKEN_COUNT: number;
  // Minutes since the last login or refresh
  IDLE_MINUTES?: number | null;
  // Last heartbeat (a page of the system open), and minutes since; null = never sent one
  LAST_SEEN_AT?: string | null;
  SEEN_MINUTES?: number | null;
  // Set by the API: a heartbeat within TOTAL.ONLINE_SEEN_MINUTES, or for a session that never
  // sent one, a login or refresh within TOTAL.ONLINE_MINUTES
  ONLINE?: boolean;
}

// One refresh token of a session. The API never sends the token or its hash.
export interface RefreshTokenModel {
  TOKEN_ID: number;
  PARENT_TOKEN_ID: number | null;
  // A = can be used, U = used (swapped for the next one), R = revoked, E = expired
  TOKEN_STATUS: "A" | "U" | "R" | "E";
  CREATED_AT: string;
  USED_AT: string | null;
  EXPIRE_AT: string;
}

// The real count of each status on /api/session; DATA stops at LIMIT rows
export interface SessionTotal {
  A: number;
  R: number;
  E: number;
  LIMIT: number;
  // People and sessions online now in this system; null when the API could not count them
  ONLINE_USERS?: number | null;
  ONLINE_SESSIONS?: number | null;
  ONLINE_MINUTES?: number;
  ONLINE_SEEN_MINUTES?: number;
}
