export const userService = {
  logins: (body: object | null) => apiGet("/api/user/login", body),
  saveLogin: (body: object | null) => apiPost("/api/user/login", body),
  unlock: (body: object | null) => apiPost("/api/login/unlock", body),
  resetPassword: (body: object | null) => apiPut("/api/login/password/reset", body),
  changePassword: (body: object | null) => apiPut("/api/login/password/change", body),
  resetDevice: (body: object | null) => apiPost("/api/login/device/reset", body),
  actionLog: (body: object | null) => apiGet("/api/user/action/log", body),
  accountLog: (body: object | null) => apiGet("/api/user/account/log", body),
};
