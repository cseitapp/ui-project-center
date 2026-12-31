export const sessionService = {
  list: (body: object | null) => apiGet("/api/session", body),
  tokens: (body: object | null) => apiGet("/api/session/tokens", body),
  revoke: (body: object) => apiPost("/api/session/revoke", body),
};
