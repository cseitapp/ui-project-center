export const projectService = {
  list: (body: object | null) => apiGet("/api/project/info", body),
  save: (body: object) => apiPost("/api/project/info", body),
  groups: (body: object | null) => apiGet("/api/project/group", body),
  saveGroup: (body: object) => apiPost("/api/project/group", body),
  managers: (body: object | null) => apiGet("/api/project/manager", body),
  saveManager: (body: object) => apiPost("/api/project/manager", body),
  deploys: (body: object | null) => apiGet("/api/project/deploy", body),
  saveDeploy: (body: object) => apiPost("/api/project/deploy", body),
  units: (body: object | null) => apiGet("/api/project/unit", body),
  saveUnit: (body: object) => apiPost("/api/project/unit", body),
  mine: (body: object | null) => apiGet("/api/project/mine", body),
  stats: () => apiGet("/api/project/stats", {}),
};
