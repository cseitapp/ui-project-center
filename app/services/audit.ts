export const auditService = {
  // { project_id (empty = every system, ADMIN / DEV of CSE Community only), entity?, action_by?, days?, limit? }
  list: (body: object | null) => apiGet("/api/audit", body),
};
