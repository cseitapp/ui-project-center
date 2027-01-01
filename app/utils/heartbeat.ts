// When a page sends a heartbeat (POST /api/auth/heartbeat). No Nuxt imports, so tests can load it.
// The API calls a session online while its last heartbeat is within 5 minutes.

// Every 2 minutes while the page is open and visible
export const HEARTBEAT_MS = 2 * 60 * 1000;
// Coming back to the page: at once, unless one went out in the last minute
export const RETURN_MS = 60 * 1000;

export const shouldBeat = (o: { loggedIn: boolean; visible: boolean; last: number; now: number; returning?: boolean }) =>
  o.loggedIn && o.visible && o.now - o.last >= (o.returning ? RETURN_MS : HEARTBEAT_MS);
