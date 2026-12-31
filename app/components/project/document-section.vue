<template>
  <!-- Documents of a system: the manual (GUIDELINE) and system documents (SYS_DOCUMENT) -->
  <project-detail-section :title="$t('systemDocuments')">
    <div class="doc-groups">
      <div v-for="g in groups" :key="g.key" class="doc-group">
        <div class="doc-group__head">
          <h3 class="doc-group__title">{{ g.title }}</h3>
          <span class="doc-group__count">{{ g.files.length }}</span>
          <v-btn
            v-if="props.canEdit"
            variant="text"
            color="primary"
            size="small"
            rounded="lg"
            class="text-none ml-auto"
            @click="openUpload(g.path)"
          >
            <Icon name="material-symbols:upload-rounded" size="1.1rem" class="mr-1" />
            {{ $t("upload") }}
          </v-btn>
        </div>
        <ul v-if="g.files.length" class="doc-list">
          <li v-for="f in g.files" :key="f.name" class="doc">
            <a
              :href="downloadUrl(g.path, f.name)"
              target="_blank"
              rel="noopener"
              class="doc__link"
              :aria-label="$t('openFile', { name: f.name })"
            >
              <span class="doc__icon" aria-hidden="true">
                <Icon :name="fileIconOf(f.name)" size="1.2rem" />
              </span>
              <span class="doc__name">{{ f.name }}</span>
              <span class="doc__size">{{ nuxtApp.$convertFileSize(f.size) }}</span>
            </a>
            <v-btn
              v-if="props.canEdit"
              icon=""
              variant="text"
              size="small"
              color="error"
              :aria-label="$t('deleteFile', { name: f.name })"
              @click="onDelete(g.path, f.name)"
            >
              <Icon name="material-symbols:delete-outline-rounded" size="1.15rem" />
            </v-btn>
          </li>
        </ul>
        <p v-else class="doc-empty">{{ $t("noFileYet") }}</p>
      </div>
    </div>

    <file-upload-dialog
      v-model="uploadOpen"
      :file-path="uploadPath"
      @on-close="uploadOpen = false"
      @on-upload-success="onUploaded"
    />
  </project-detail-section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ projectId: string; canEdit: boolean }>();
const emit = defineEmits<{ count: [n: number] }>();

const nuxtApp: any = useNuxtApp();
const { t } = useI18n();
const fileStore = useFileStore();

const manual = ref<FileInfoModel[]>([]);
const sysDocs = ref<FileInfoModel[]>([]);
const manualPath = computed(() => "/" + props.projectId + "/GUIDELINE");
const sysDocPath = computed(() => "/" + props.projectId + "/SYS_DOCUMENT");

const groups = computed(() => [
  { key: "manual", title: t("manual"), path: manualPath.value, files: manual.value },
  { key: "sys", title: t("systemDocuments"), path: sysDocPath.value, files: sysDocs.value },
]);

const load = async () => {
  if (!props.projectId) return;
  const [a, b] = await Promise.all([
    fileStore.acGetFileList({ path: manualPath.value }),
    fileStore.acGetFileList({ path: sysDocPath.value }),
  ]);
  manual.value = a ?? [];
  sysDocs.value = b ?? [];
};
watch(() => props.projectId, load, { immediate: true });
watch(() => manual.value.length + sysDocs.value.length, (n) => emit("count", n), { immediate: true });

// Through the UI server, which fetches it from the API with the user's token
const downloadUrl = (path: string, name: string) =>
  "/api/file/download?path=" + encodeURIComponent(path + "/" + name);

const uploadOpen = ref(false);
const uploadPath = ref("");
const openUpload = (path: string) => {
  uploadPath.value = path;
  uploadOpen.value = true;
};
const onUploaded = async () => {
  uploadOpen.value = false;
  await load();
};

const onDelete = (path: string, name: string) => {
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      nuxtApp.$openLoading();
      const res: ResponseModel = await fileStore.acRemoveFile({ path: path + "/" + name });
      nuxtApp.$closeLoading();
      if (res.ERROR_CODE == "00") await load();
      else nuxtApp.$openAlert("E", res.ERROR_DESC);
    })
    .catch(() => {});
};
</script>

<style scoped>
.doc-groups {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
}
.doc-group {
  border-right: 1px solid var(--color-line);
  margin-right: -1px;
}
.doc-group__head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px 10px 18px;
  background: var(--color-surface-page);
  border-bottom: 1px solid var(--color-line);
}
.doc-group__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.doc-group__count {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
  border: 1px solid var(--color-line);
  border-radius: 10px;
  padding: 0 7px;
  background: var(--color-surface);
}
.doc-list {
  list-style: none;
}
.doc {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 10px 0 0;
  border-bottom: 1px solid var(--color-line);
}
.doc__link {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
  padding: 10px 18px;
  color: var(--color-text-strong);
  text-decoration: none;
}
.doc__link:hover .doc__name {
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.doc__link:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
}
.doc__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: var(--color-surface-page);
  border: 1px solid var(--color-line);
  color: var(--color-text-subtle);
}
.doc__name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.doc__size {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
  white-space: nowrap;
}
.doc-empty {
  padding: 18px;
  color: var(--color-text-subtle);
}
</style>
