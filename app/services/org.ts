export const orgService = {
  branches: (body: object) => apiGet("/api/branch", body),
  sections: (body: object) => apiGet("/api/section", body),
  teams: (body: object) => apiGet("/api/team", body),
  organizations: (body: object) => apiGet("/api/organization", body),
  positions: (body: object) => apiGet("/api/position", body),
  managementGroup: (body: object) => apiGet("/api/org/management", body),
  managementDetail: (body: object) => apiGet("/api/org/management/detail", body),
  managementList: (body: object) => apiGet("/api/org/management/list", body),
  saveManagement: (body: object) => apiPost("/api/org/management", body),
};
