// Notification management (ADMIN / DEV)
export const notificationService = {
  types: () => apiGet("/api/notification/type", {}),
  saveType: (body: object) => apiPost("/api/notification/type", body),
  codes: () => apiGet("/api/notification/codes", {}),
  saveCode: (body: object) => apiPost("/api/notification/code", body),
  push: (body: object) => apiGet("/api/notification/push", body),
  setPush: (body: object) => apiPost("/api/notification/push", body),
};
