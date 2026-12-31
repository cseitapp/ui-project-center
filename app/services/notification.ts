// Notification management (ADMIN / DEV)
export const notificationService = {
  types: () => apiGet("/api/notification/type", {}),
  saveType: (body: object) => apiPost("/api/notification/type", body),
  codes: () => apiGet("/api/notification/codes", {}),
  saveCode: (body: object) => apiPost("/api/notification/code", body),
  push: (body: object) => apiGet("/api/notification/push", body),
  setPush: (body: object) => apiPost("/api/notification/push", body),
  emails: (body: object) => apiGet("/api/notification/email", body),
  emailSummary: () => apiGet("/api/notification/email/summary", {}),
  // body.user_names: "A,B" (a string, the API refuses lists)
  setEmail: (body: object) => apiPost("/api/notification/email", body),
  testEmail: (body: object) => apiPost("/api/notification/email/test", body),
};
