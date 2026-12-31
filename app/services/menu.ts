export const menuService = {
  list: (body: object) => apiGet("/api/menu", body),
  save: (body: object) => apiPost("/api/menu", body),
  // The menus a role can open; also the signed-in user's own menus
  roleMenus: (body: object) => apiGet("/api/menu/role", body),
  saveRoleMenu: (body: object) => apiPost("/api/menu/role", body),
  // Personal menus, given to one user on top of their role's
  userMenus: (body: object) => apiGet("/api/menu/user", body),
  saveUserMenu: (body: object) => apiPost("/api/menu/user", body),
};
