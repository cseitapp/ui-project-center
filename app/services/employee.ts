export const employeeService = {
  list: (body: object | null) => apiGet("/api/user", body),
};
