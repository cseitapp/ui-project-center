export const fileService = {
  upload: (form: FormData) => apiUpload("/api/file/upload", form),
  list: (body: object) => apiGet("/api/files", body),
  remove: (body: object) => apiPost("/api/files/remove", body),
  removeFolder: (body: object) => apiPost("/api/files/remove/folder", body),
};
