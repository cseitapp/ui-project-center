export const passcodeService = {
  list: (body: object | null) => apiGet("/api/passcode/list", body),
  log: (body: object | null) => apiGet("/api/passcode/log", body),
  types: (body: object | null) => apiGet("/api/passcode/type", body),
  create: (body: object) => apiPost("/api/passcode", body),
  save: (body: object) => apiPost("/api/passcode/update", body),
  change: (body: object) => apiPost("/api/passcode/change", body),
  reset: (body: object) => apiPost("/api/passcode/reset", body),
  unlock: (body: object) => apiPost("/api/passcode/unlock", body),
};
