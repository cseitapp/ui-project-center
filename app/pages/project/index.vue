<template>
  <div class="project-page">
    <header class="project-page__head">
      <div>
        <h1 class="project-page__title">{{ $t("systemInfo") }}</h1>
        <p class="project-page__count">
          {{ $t("systemCount", { n: dataList.length }) }}
        </p>
      </div>
      <v-btn
        v-if="canEdit"
        color="primary"
        variant="flat"
        rounded="lg"
        height="40"
        @click="goToAddNewItem('NEW')"
      >
        <Icon name="material-symbols:add-rounded" size="1.25rem" class="project-page__add-icon mr-1" />
        {{ $t("addNew") }}
      </v-btn>
    </header>

    <v-card class="project-table" rounded="lg" elevation="0">
      <div class="project-table__toolbar">
        <v-text-field
          v-model="txtSearch"
          class="project-table__search"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
          :placeholder="$t('searchProjectHint')"
          :aria-label="$t('Search')"
        >
          <template #prepend-inner>
            <Icon name="material-symbols:search-rounded" size="1.25rem" class="project-table__search-icon" />
          </template>
        </v-text-field>

        <v-select
          v-for="f in filters"
          :key="f.key"
          v-model="f.model.value"
          class="project-table__filter"
          :items="f.items"
          item-title="TEXT"
          item-value="CODE"
          :label="f.label"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
        />

        <v-btn
          v-if="hasFilter"
          variant="text"
          color="primary"
          rounded="lg"
          @click="clearFilters"
        >
          {{ $t("clearFilter") }}
        </v-btn>
      </div>

      <v-data-table
        v-model:page="page"
        class="project-table__grid"
        :headers="headers"
        :items="filteredList"
        :items-per-page="12"
        :items-per-page-options="[12, 24, 48]"
        :items-per-page-text="$t('itemShowing')"
        :hide-default-header="mobile"
        item-value="PRO_ID"
        density="comfortable"
        hover
        @click:row="onRowClick"
      >
        <template v-if="mobile" #item="{ item }: any">
          <tr class="project-row-mobile" @click="goToProjectDetail(item.PRO_ID)">
            <td>
              <div class="project-name">
                <span class="project-name__icon">
                  <Icon :name="item.PRO_ICON || 'gg:website'" size="1.25rem" />
                </span>
                <div class="project-name__text">
                  <nuxt-link
                    :to="'/project/details/' + item.PRO_ID"
                    class="project-name__la"
                    @click.stop
                  >
                    {{ item.PRO_NAME_LA }}
                  </nuxt-link>
                  <span class="project-row-mobile__meta">
                    <span class="project-code">{{ item.PRO_ID }}</span>
                    <span v-if="statusOf(item.PRO_STATUS)" class="project-status">
                      <span
                        class="project-status__dot"
                        :class="statusOf(item.PRO_STATUS)?.CLASS?.replace('text-', 'bg-')"
                      />
                      {{ statusOf(item.PRO_STATUS)?.TEXT }}
                    </span>
                  </span>
                </div>
              </div>
            </td>
            <td class="text-end project-row-mobile__action">
              <project-row-actions
                :can-edit="canEdit"
                @view="goToProjectDetail(item.PRO_ID)"
                @edit="goToAddNewItem(item.PRO_ID)"
                @delete="onDeleteItem(item)"
              />
            </td>
          </tr>
        </template>

        <template #item.PRO_NAME_LA="{ item }: any">
          <div class="project-name">
            <span class="project-name__icon">
              <Icon :name="item.PRO_ICON || 'gg:website'" size="1.25rem" />
            </span>
            <div class="project-name__text">
              <nuxt-link
                :to="'/project/details/' + item.PRO_ID"
                class="project-name__la"
                @click.stop
              >
                {{ item.PRO_NAME_LA }}
              </nuxt-link>
              <span class="project-name__en">{{ item.PRO_NAME_EN }}</span>
            </div>
          </div>
        </template>

        <template #item.PRO_ID="{ item }: any">
          <span class="project-code">{{ item.PRO_ID }}</span>
        </template>

        <template #item.PRO_TYPE="{ item }: any">
          <span v-if="typeOf(item.PRO_TYPE)" class="project-type">
            <Icon :name="typeOf(item.PRO_TYPE)?.ICON ?? ''" class="project-type__icon" />
            {{ typeOf(item.PRO_TYPE)?.TEXT }}
          </span>
        </template>

        <template #item.ADDRESS="{ item }: any">
          <a
            v-if="item.PRO_TYPE != 'A' && item.ADDRESS"
            :href="item.ADDRESS"
            target="_blank"
            rel="noopener"
            class="project-address project-address--link"
            :title="item.ADDRESS"
            @click.stop
          >
            {{ item.ADDRESS }}
          </a>
          <span v-else class="project-address" :title="item.ADDRESS">{{ item.ADDRESS }}</span>
        </template>

        <template #item.PRO_STATUS="{ item }: any">
          <span v-if="statusOf(item.PRO_STATUS)" class="project-status">
            <span
              class="project-status__dot"
              :class="statusOf(item.PRO_STATUS)?.CLASS?.replace('text-', 'bg-')"
            />
            {{ statusOf(item.PRO_STATUS)?.TEXT }}
          </span>
        </template>

        <template #item.ACTION="{ item }: any">
          <project-row-actions
            :can-edit="canEdit"
            @view="goToProjectDetail(item.PRO_ID)"
            @edit="goToAddNewItem(item.PRO_ID)"
            @delete="onDeleteItem(item)"
          />
        </template>

        <template #no-data>
          <div class="project-empty">
            <Icon name="material-symbols:apps-outage-outline-rounded" size="2.5rem" class="project-empty__icon" />
            <template v-if="dataList.length == 0">
              <p class="project-empty__title">{{ $t("noSystemYet") }}</p>
              <v-btn
                v-if="canEdit"
                color="primary"
                variant="tonal"
                rounded="lg"
                class="mt-3"
                @click="goToAddNewItem('NEW')"
              >
                {{ $t("addNew") }}
              </v-btn>
            </template>
            <template v-else>
              <p class="project-empty__title">{{ $t("noSystemFound") }}</p>
              <v-btn
                variant="tonal"
                color="primary"
                rounded="lg"
                class="mt-3"
                @click="clearFilters"
              >
                {{ $t("clearFilter") }}
              </v-btn>
            </template>
          </div>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

definePageMeta({
  layout: "custom",
  middleware: ["auth", "menu"],
});

const nuxtApp: any = useNuxtApp();
const route: any = useRoute();
const { t } = useI18n();
const { smAndDown: mobile } = useDisplay();

const projectStore = useProjectStore();
const loginStore = useLoginStore();
const utilStore = useUtilStore();

const canEdit = computed(() => loginStore.isAdmin || loginStore.isDev);

const dataList = ref<ProjectListModel[]>([]);
const txtSearch = ref("");
const page = ref(1);
const filterStatus = ref<string | null>(null);
const filterType = ref<string | null>(null);
const filterGroup = ref<number | null>(null);

const statusItems = computed(() => projectStore.getProjectStatus);
const typeItems = computed(() => projectStore.getProjectType);
const groupItems = computed(() => {
  const seen = new Map<number, ProjectListModel>();
  for (const p of dataList.value) {
    if (p.GROUP_ID != null && !seen.has(p.GROUP_ID)) seen.set(p.GROUP_ID, p);
  }
  return [...seen.values()]
    .sort((a, b) => (a.GROUP_ORDER ?? 0) - (b.GROUP_ORDER ?? 0))
    .map((p) => ({ CODE: p.GROUP_ID, TEXT: p.GROUP_NAME }));
});

const filters = computed(() => [
  { key: "status", label: t("status"), items: statusItems.value, model: filterStatus },
  { key: "type", label: t("type"), items: typeItems.value, model: filterType },
  { key: "group", label: t("group"), items: groupItems.value, model: filterGroup },
]);

const hasFilter = computed(
  () =>
    !!txtSearch.value ||
    filterStatus.value != null ||
    filterType.value != null ||
    filterGroup.value != null
);

const filteredList = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  return dataList.value.filter((p) => {
    if (filterStatus.value != null && p.PRO_STATUS != filterStatus.value) return false;
    if (filterType.value != null && p.PRO_TYPE != filterType.value) return false;
    if (filterGroup.value != null && p.GROUP_ID != filterGroup.value) return false;
    if (!q) return true;
    return [p.PRO_NAME_LA, p.PRO_NAME_EN, p.PRO_ID].some((v) =>
      (v ?? "").toLowerCase().includes(q)
    );
  });
});

watch([txtSearch, filterStatus, filterType, filterGroup], () => {
  page.value = 1;
});

const allHeaders = computed(() => [
  { title: t("system"), key: "PRO_NAME_LA", align: "start" },
  { title: t("id"), key: "PRO_ID", align: "start" },
  { title: t("group"), key: "GROUP_NAME", align: "start" },
  { title: t("type"), key: "PRO_TYPE", align: "start" },
  { title: t("Address"), key: "ADDRESS", align: "start", sortable: false },
  { title: t("status"), key: "PRO_STATUS", align: "start" },
  { title: "", key: "ACTION", align: "end", sortable: false, width: 56 },
]);
const MOBILE_KEYS = ["PRO_NAME_LA", "ACTION"];
const headers = computed<any[]>(() =>
  mobile.value
    ? allHeaders.value.filter((h) => MOBILE_KEYS.includes(h.key))
    : allHeaders.value
);

const typeOf = (code: string) =>
  utilStore.acGetCodetoText(projectStore.getProjectType, code);
const statusOf = (code: string) =>
  utilStore.acGetCodetoText(projectStore.getProjectStatus, code);

const clearFilters = () => {
  txtSearch.value = "";
  filterStatus.value = null;
  filterType.value = null;
  filterGroup.value = null;
};

onMounted(async () => {
  // Opened from the groups page with ?group=: show only that group
  if (route.query.group) filterGroup.value = Number(route.query.group);
  await onLoadProjectList();
});
// Drop ?group= once the group filter changes, so a reload doesn't filter again
watch(filterGroup, (v) => {
  if (route.query.group && Number(route.query.group) !== v) {
    const { group: _group, ...query } = route.query;
    navigateTo({ query }, { replace: true });
  }
});

const onLoadProjectList = async () => {
  nuxtApp.$openLoading();
  await projectStore.acGetProjectList({ status: "", type: "" });
  dataList.value = projectStore.getProjectList;
  nuxtApp.$closeLoading();
};

const onRowClick = (_e: Event, row: any) => {
  goToProjectDetail(row.item.PRO_ID);
};

const goToAddNewItem = (id: string) => {
  nuxtApp.$router.push("/project/addNew/" + id);
};

const goToProjectDetail = (id: string) => {
  nuxtApp.$router.push("/project/details/" + id);
};

const onDeleteItem = async (item: ProjectListModel) => {
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      const body = {
        project_id: item.PRO_ID,
        action: utilStore.getActnoCode.DELETE,
      };
      nuxtApp.$openLoading();
      await projectStore
        .acInsertProjectInfo(body)
        .then(async (result: ResponseModel) => {
          nuxtApp.$closeLoading();
          if (result.ERROR_CODE == "00") {
            nuxtApp
              .$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC)
              .then(async () => {
                await onLoadProjectList();
              });
          } else {
            nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
          }
        });
    })
    .catch(() => {});
};
</script>

<style scoped>
.project-page__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}
.project-page__title {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.project-page__add-icon {
  color: inherit;
}
.project-page__count {
  margin-top: 2px;
  font-size: var(--font-size-root);
  color: var(--color-text-subtle);
}

.project-table {
  border: 1px solid var(--color-line);
  overflow: hidden;
}
.project-table__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.project-table__search {
  flex: 1 1 280px;
  max-width: 360px;
}
.project-table__search-icon {
  color: var(--color-text-subtle);
}
.project-table__filter {
  flex: 0 1 180px;
  min-width: 150px;
}

/* Quiet table: overrides the loud global .v-table styles in vuetify.css */
.project-table__grid {
  color: var(--color-text-strong) !important;
  font-size: var(--font-size-root) !important;
}
.project-table__grid :deep(thead) {
  background-color: transparent !important;
}
.project-table__grid :deep(thead th) {
  background-color: var(--color-surface-page) !important;
  color: var(--color-text-subtle) !important;
  font-size: var(--font-size-small);
  font-weight: 600 !important;
  border-bottom: 1px solid var(--color-line) !important;
  white-space: nowrap;
  word-break: normal;
}
.project-table__grid :deep(tbody tr) {
  background-color: transparent !important;
  cursor: pointer;
}
.project-table__grid :deep(tbody td) {
  border-bottom: 1px solid var(--color-line) !important;
  height: 60px !important;
}
.project-table__grid :deep(.v-data-table-footer) {
  border-top: 0;
  background-color: transparent;
  color: var(--color-text-subtle);
  font-size: var(--font-size-small);
}

.project-name {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.project-name__icon {
  display: grid;
  place-items: center;
  flex: 0 0 36px;
  height: 36px;
  border-radius: var(--radius-table);
  background: rgb(var(--v-theme-primary), 0.08);
  color: var(--color-primary);
}
.project-name__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.project-name__la {
  font-weight: 600;
  color: var(--color-text-strong);
  text-decoration: none;
}
.project-name__la:hover {
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.project-name__la:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 2px;
}
.project-name__en {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}

.project-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-strong);
  white-space: nowrap;
}

.project-type {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
.project-type__icon {
  color: var(--color-text-subtle);
}

.project-address {
  display: inline-block;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
  color: var(--color-text-subtle);
}
.project-address--link {
  color: var(--color-primary);
  text-decoration: none;
}
.project-address--link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.project-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}
.project-status__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.project-row-mobile__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  margin-top: 2px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.project-row-mobile__meta .project-code {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.project-row-mobile__action {
  width: 48px;
}

.project-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
}
.project-empty__icon {
  color: var(--color-line-strong);
  margin-bottom: 8px;
}
.project-empty__title {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text-strong);
}

@media (max-width: 599px) {
  .project-page__head {
    align-items: center;
  }
  .project-page__title {
    font-size: 19px;
  }
  .project-table__toolbar {
    padding: 12px;
  }
  .project-table__search {
    flex: 1 1 100%;
    max-width: none;
  }
  .project-table__filter {
    flex: 1 1 0;
    min-width: 0;
  }
}
</style>
