export const roleService = {
  list: (body: object | null) => apiGet("/api/role", body),
  save: (body: object) => apiPost("/api/role", body),
  details: (body: object | null) => apiGet("/api/role/Detail", body),
  saveUserRole: (body: object) => apiPost("/api/role/user", body),
};
