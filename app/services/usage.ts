export const usageService = {
  // { project_id (empty = every system the caller may see), days: 7..730 }
  stats: (body: object | null) => apiGet("/api/usage", body),
};
