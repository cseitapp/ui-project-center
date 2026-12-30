export const useFileStore = defineStore("file", {
  state: () => ({}),
  getters: {},
  actions: {
    acUploadFiles(body: FormData) {
      return fileService.upload(body);
    },
    acRemoveFolder(body: object) {
      return fileService.removeFolder(body);
    },
    acRemoveFile(body: object) {
      return fileService.remove(body);
    },
    // A folder that cannot be read shows as empty
    async acGetFileList(body: object): Promise<FileInfoModel[]> {
      try {
        return (await fileService.list(body)).DATA;
      } catch {
        return [];
      }
    },
  },
});
