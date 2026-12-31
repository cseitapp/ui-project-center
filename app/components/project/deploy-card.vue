<template>
  <!-- Where a system is deployed: UI / API / DB / mobile app per environment (ADMIN / DEV) -->
  <project-detail-section :title="$t('deployInfo')" :hint="$t('deployInfoHint')">
    <template v-if="props.canEdit" #action>
      <v-btn variant="outlined" rounded="lg" class="text-none section-btn" @click="openDialog(null)">
        <Icon name="material-symbols:add-rounded" size="1.2rem" class="mr-1" />
        {{ $t("addDeploy") }}
      </v-btn>
    </template>

    <v-data-table
      class="deploy-card__table"
      :headers="headers"
      :items="projectStore.getProjectDeploy"
      :loading="loading"
      :items-per-page="-1"
      item-value="ID"
      density="comfortable"
      hide-default-footer
      mobile-breakpoint="sm"
      :hide-default-header="mobile"
    >
      <template #item.ENV="{ item }: any">
        <span class="deploy-env" :class="'deploy-env--' + item.ENV.toLowerCase()">{{ item.ENV }}</span>
      </template>

      <template #item.DEPLOY_TYPE="{ item }: any">
        <span class="deploy-type">
          <Icon :name="typeOf(item.DEPLOY_TYPE)?.ICON ?? ''" class="deploy-type__icon" />
          {{ typeOf(item.DEPLOY_TYPE)?.TEXT ?? item.DEPLOY_TYPE }}
        </span>
      </template>

      <template #item.SERVER="{ item }: any">
        <span v-if="item.SERVER || item.PORT" class="deploy-mono">
          {{ item.SERVER }}<template v-if="item.PORT">:{{ item.PORT }}</template>
        </span>
        <span v-else class="deploy-muted">—</span>
      </template>

      <template #item.URL="{ item }: any">
        <div class="deploy-url">
        <template v-if="isWebUrl(item.URL)">
          <v-btn
            v-if="MOBILE_TYPES.includes(item.DEPLOY_TYPE)"
            :href="item.URL"
            target="_blank"
            rel="noopener"
            size="small"
            variant="outlined"
            color="primary"
            rounded="lg"
            class="text-none"
          >
            <Icon name="material-symbols:download-rounded" class="mr-1" />
            {{ $t("download") }}
          </v-btn>
          <span v-else class="deploy-url__row">
            <a :href="item.URL" target="_blank" rel="noopener" class="deploy-link" :title="item.URL">
              {{ item.URL }}
            </a>
            <base-copy-button :text="item.URL" :label="$t('copyUrl')" />
          </span>
        </template>
        <span v-else class="deploy-muted">{{ item.URL || "—" }}</span>
        <span v-if="item.NOTE" class="deploy-note" :title="item.NOTE">{{ item.NOTE }}</span>
        </div>
      </template>

      <template #item.VERSION="{ item }: any">
        <span class="deploy-mono">{{ item.VERSION || "—" }}</span>
      </template>

      <template #item.STATUS="{ item }: any">
        <span class="deploy-status">
          <span class="deploy-status__dot" :class="item.STATUS == 'A' ? 'bg-success' : 'bg-error'" />
          {{ item.STATUS == "A" ? $t("Active") : $t("Unactive") }}
        </span>
      </template>

      <template #item.ACTION="{ item }: any">
        <v-menu v-if="props.canEdit" location="bottom end">
          <template #activator="{ props: menu }">
            <v-btn v-bind="menu" icon="" variant="text" size="small" :aria-label="$t('moreActions')">
              <Icon name="material-symbols:more-vert" size="1.25rem" />
            </v-btn>
          </template>
          <v-list density="compact" rounded="lg" min-width="160">
            <v-list-item @click="openDialog(item)">
              <template #prepend>
                <Icon name="material-symbols:edit-outline-rounded" class="mr-3" />
              </template>
              <v-list-item-title>{{ $t("edit") }}</v-list-item-title>
            </v-list-item>
            <v-divider class="my-1" />
            <v-list-item base-color="error" @click="onDelete(item)">
              <template #prepend>
                <Icon name="material-symbols:delete-outline-rounded" class="mr-3" />
              </template>
              <v-list-item-title>{{ $t("Delete") }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </template>

      <template #no-data>
        <div class="deploy-empty">
          <Icon name="material-symbols:deployed-code-outline" size="2rem" class="deploy-empty__icon" />
          <p>{{ $t("noDeployYet") }}</p>
        </div>
      </template>
    </v-data-table>

    <project-deploy-dialog
      v-model="dialog"
      :project-id="props.projectId"
      :item="editing"
      @saved="load"
    />
  </project-detail-section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const props = defineProps<{ projectId: string; canEdit: boolean }>();
const emit = defineEmits<{ count: [n: number] }>();

const nuxtApp: any = useNuxtApp();
const { t } = useI18n();
// Phones get stacked rows; their sort box is not needed
const { xs: mobile } = useDisplay();
const projectStore = useProjectStore();
const utilStore = useUtilStore();

const MOBILE_TYPES = MOBILE_DEPLOY_TYPES;
const loading = ref(false);
const dialog = ref(false);
const editing = ref<ProjectDeployModel | null>(null);

const headers = computed<any[]>(() => [
  { title: t("environment"), key: "ENV", sortable: false },
  { title: t("deployType"), key: "DEPLOY_TYPE", sortable: false },
  { title: t("server"), key: "SERVER", sortable: false },
  { title: t("deployUrl"), key: "URL", sortable: false },
  { title: t("version"), key: "VERSION", sortable: false },
  { title: t("status"), key: "STATUS", sortable: false },
  { title: "", key: "ACTION", sortable: false, align: "end", width: 56 },
]);

const typeOf = (code: string) => utilStore.acGetCodetoText(projectStore.getDeployTypes, code);
const isWebUrl = (v: string | null) => !!v && /^https?:\/\/\S+$/i.test(v);

const load = async () => {
  if (!props.projectId) return;
  loading.value = true;
  await projectStore.acGetProjectDeploy({ project_id: props.projectId, env: "", status: "" });
  loading.value = false;
};
watch(() => props.projectId, load, { immediate: true });
watch(() => projectStore.getProjectDeploy.length, (n) => emit("count", n), { immediate: true });

const openDialog = (item: ProjectDeployModel | null) => {
  editing.value = item;
  dialog.value = true;
};

const onDelete = (item: ProjectDeployModel) => {
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      nuxtApp.$openLoading();
      const result: ResponseModel = await projectStore.acInsertProjectDeploy({
        id: item.ID,
        project_id: item.PRO_ID,
        action: utilStore.getActnoCode.DELETE,
      });
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") await load();
      else nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    })
    .catch(() => {});
};
</script>

<style scoped>
/* Neutral like "Open system": Edit stays the only filled blue button */
.section-btn {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}

/* Quiet table: overrides the global .v-table styles in vuetify.css */
.deploy-card__table {
  color: var(--color-text-strong) !important;
  font-size: var(--font-size-root) !important;
}
.deploy-card__table :deep(thead) {
  background-color: transparent !important;
}
.deploy-card__table :deep(thead th) {
  background-color: var(--color-surface-page) !important;
  color: var(--color-text-subtle) !important;
  font-size: var(--font-size-small);
  font-weight: 600 !important;
  border-bottom: 1px solid var(--color-line) !important;
  white-space: nowrap;
  word-break: normal;
}
.deploy-card__table :deep(tbody tr) {
  background-color: transparent !important;
}
.deploy-card__table :deep(tbody td) {
  border-bottom: 1px solid var(--color-line) !important;
  height: 52px !important;
}

.deploy-env {
  display: inline-block;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-small);
  font-weight: 600;
  border: 1px solid var(--color-line-strong);
  color: var(--color-text-strong);
}
.deploy-env--prod {
  border-color: rgb(var(--v-theme-primary), 0.4);
  background: rgb(var(--v-theme-primary), 0.08);
  color: var(--color-primary-dark);
}

.deploy-type {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
.deploy-type__icon {
  color: var(--color-text-subtle);
}
.deploy-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  white-space: nowrap;
}
.deploy-muted {
  color: var(--color-text-subtle);
}
.deploy-link {
  display: inline-block;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
  color: var(--color-primary);
  text-decoration: none;
}
.deploy-link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.deploy-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}
.deploy-status__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.deploy-url {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 6px 0;
}
.deploy-url__row {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  max-width: 100%;
  min-width: 0;
}
.deploy-note {
  display: inline-block;
  max-width: 220px;
  font-size: var(--font-size-small);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
  color: var(--color-text-subtle);
}
.deploy-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 32px 16px;
  color: var(--color-text-subtle);
}
.deploy-empty__icon {
  color: var(--color-line-strong);
}
</style>
