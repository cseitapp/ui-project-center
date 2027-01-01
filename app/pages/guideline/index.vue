<template>
  <div class="gl-page">
    <!-- The user guide of CSE Community: files in its GUIDELINE folder, read only -->
    <header class="gl-head">
      <span class="gl-head__icon" aria-hidden="true">
        <Icon name="material-symbols:menu-book-outline-rounded" size="1.6rem" class="gl-head__glyph" />
      </span>
      <div class="gl-head__text">
        <h1 class="gl-head__title">{{ $t("guidelineMenu") }}</h1>
        <p class="gl-head__sub">{{ $t("guidelineSub") }}</p>
      </div>
    </header>

    <v-card class="gl-card" rounded="lg" elevation="0">
      <div class="gl-card__head">
        <h2 class="gl-card__title">{{ $t("manual") }}</h2>
        <span v-if="state == 'ready'" class="gl-card__count">{{ files.length }}</span>
      </div>

      <div v-if="state == 'loading'" class="gl-skeleton" aria-busy="true">
        <v-skeleton-loader v-for="i in 3" :key="i" type="list-item-avatar-two-line" />
      </div>

      <div v-else-if="state == 'error'" class="gl-empty">
        <Icon name="material-symbols:cloud-off-outline-rounded" size="2.5rem" class="gl-empty__icon" />
        <p class="gl-empty__title">{{ $t("guidelineLoadFailed") }}</p>
        <v-btn variant="tonal" color="primary" rounded="lg" class="text-none mt-3" @click="load">
          {{ $t("tryAgain") }}
        </v-btn>
      </div>

      <div v-else-if="files.length == 0" class="gl-empty">
        <Icon name="material-symbols:menu-book-outline-rounded" size="2.5rem" class="gl-empty__icon" />
        <p class="gl-empty__title">{{ $t("noFileYet") }}</p>
        <p class="gl-empty__text">{{ $t("guidelineEmptyHint") }}</p>
      </div>

      <ul v-else class="gl-list">
        <li v-for="f in files" :key="f.name">
          <!-- A PDF opens in the page; anything else opens or downloads in a new tab -->
          <button
            v-if="f.pdf"
            type="button"
            class="gl-file"
            :aria-label="$t('previewFile', { name: f.name })"
            @click="openPreview(f.name)"
          >
            <span class="gl-file__icon" aria-hidden="true">
              <Icon :name="fileIconOf(f.name)" size="1.3rem" class="gl-file__pdf" />
            </span>
            <span class="gl-file__text">
              <span class="gl-file__name">{{ f.name }}</span>
              <span class="gl-file__meta">{{ f.meta }}</span>
            </span>
            <Icon name="material-symbols:visibility-outline-rounded" size="1.2rem" class="gl-file__action" aria-hidden="true" />
          </button>
          <a
            v-else
            :href="downloadUrl(f.name)"
            target="_blank"
            rel="noopener"
            class="gl-file"
            :aria-label="$t('openFile', { name: f.name })"
          >
            <span class="gl-file__icon" aria-hidden="true">
              <Icon :name="fileIconOf(f.name)" size="1.3rem" />
            </span>
            <span class="gl-file__text">
              <span class="gl-file__name">{{ f.name }}</span>
              <span class="gl-file__meta">{{ f.meta }}</span>
            </span>
            <Icon name="material-symbols:download-rounded" size="1.2rem" class="gl-file__action" aria-hidden="true" />
          </a>
        </li>
      </ul>
    </v-card>

    <v-dialog v-model="previewOpen" max-width="1100">
      <v-card rounded="lg" class="gl-preview">
        <div class="gl-preview__head">
          <Icon name="material-symbols:picture-as-pdf-outline-rounded" size="1.2rem" class="gl-preview__icon" />
          <p class="gl-preview__title">{{ previewName }}</p>
          <v-btn
            :href="downloadUrl(previewName)"
            target="_blank"
            rel="noopener"
            variant="text"
            color="primary"
            size="small"
            rounded="lg"
            class="text-none ml-auto"
          >
            <Icon name="material-symbols:open-in-new-rounded" size="1.1rem" class="mr-1" />
            {{ $t("openInNewTab") }}
          </v-btn>
          <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="previewOpen = false">
            <Icon name="material-symbols:close-rounded" size="1.2rem" />
          </v-btn>
        </div>
        <iframe v-if="previewOpen" :src="downloadUrl(previewName)" :title="previewName" class="gl-preview__frame" />
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

definePageMeta({
  layout: "custom",
  middleware: ["auth"],
});

const nuxtApp: any = useNuxtApp();
const { t } = useI18n();
const fileStore = useFileStore();

const folder = computed(() => "/" + nuxtApp.$env.projectID + "/GUIDELINE");
const raw = ref<FileInfoModel[]>([]);
const state = ref<"loading" | "ready" | "error">("loading");

const files = computed(() =>
  sortNewestFirst(raw.value).map((f) => {
    const date = ftpDate(f.rawModifiedAt).text;
    const size = nuxtApp.$convertFileSize(f.size);
    return { name: f.name, pdf: isPdf(f.name), meta: date ? size + " · " + t("uploadedOn", { date }) : size };
  })
);

const load = async () => {
  state.value = "loading";
  const list = await fileStore.acGetFileList({ path: folder.value });
  if (Array.isArray(list)) {
    raw.value = list;
    state.value = "ready";
  } else {
    state.value = "error";
  }
};
onMounted(load);

// Through the UI server, which fetches it from the API with the user's token
const downloadUrl = (name: string) =>
  "/api/file/download?path=" + encodeURIComponent(folder.value + "/" + name);

const previewOpen = ref(false);
const previewName = ref("");
const openPreview = (name: string) => {
  previewName.value = name;
  previewOpen.value = true;
};
</script>

<style scoped>
.gl-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}
.gl-head__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  flex: none;
  border-radius: 10px;
  background: var(--color-surface-page);
  border: 1px solid var(--color-line);
}
/* The icon component sets its own colour, so the tint goes on it, not its box */
.gl-head__glyph {
  color: var(--color-primary);
}
.gl-head__text {
  min-width: 0;
}
.gl-head__title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.gl-head__sub {
  max-width: 75ch;
  color: var(--color-text-subtle);
}

.gl-card {
  border: 1px solid var(--color-line);
  overflow: hidden;
}
.gl-card__head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  background: var(--color-surface-page);
  border-bottom: 1px solid var(--color-line);
}
.gl-card__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.gl-card__count {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
  border: 1px solid var(--color-line);
  border-radius: 10px;
  padding: 0 7px;
  background: var(--color-surface);
}
.gl-skeleton {
  padding: 4px 0;
}

.gl-list {
  list-style: none;
}
.gl-list li + li {
  border-top: 1px solid var(--color-line);
}
.gl-file {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 12px 18px;
  text-align: left;
  color: var(--color-text-strong);
  text-decoration: none;
  background: none;
  border: 0;
  cursor: pointer;
  font: inherit;
}
.gl-file:hover {
  background: var(--color-surface-page);
}
.gl-file:hover .gl-file__name {
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.gl-file:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
}
.gl-file__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 8px;
  background: var(--color-surface-page);
  border: 1px solid var(--color-line);
  color: var(--color-text-subtle);
}
.gl-file__pdf {
  color: rgb(var(--v-theme-error));
}
.gl-file__text {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.gl-file__name {
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gl-file__meta {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.gl-file__action {
  flex: none;
  color: var(--color-text-subtle);
}

.gl-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
  text-align: center;
}
.gl-empty__icon {
  color: var(--color-text-subtle);
  margin-bottom: 8px;
}
.gl-empty__title {
  font-weight: 600;
  color: var(--color-text-strong);
}
.gl-empty__text {
  color: var(--color-text-subtle);
  max-width: 420px;
}

.gl-preview__head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 8px 8px 16px;
  border-bottom: 1px solid var(--color-line);
}
.gl-preview__icon {
  flex: none;
  color: rgb(var(--v-theme-error));
}
.gl-preview__title {
  min-width: 0;
  font-weight: 600;
  color: var(--color-text-strong);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gl-preview__frame {
  display: block;
  width: 100%;
  height: 80vh;
  border: 0;
  background: var(--color-surface-page);
}
</style>
