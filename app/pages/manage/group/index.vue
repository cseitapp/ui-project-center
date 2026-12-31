<template>
  <div class="grp-page">
    <header class="grp-head">
      <div class="grp-head__text">
        <h1 class="grp-head__title">{{ $t("systemGroups") }}</h1>
        <p class="grp-head__sub">
          {{ hasFilter ? $t("groupCountOf", { n: filteredList.length, total: dataList.length }, dataList.length) : $t("groupCount", { n: dataList.length }, dataList.length) }}
          <template v-if="offCount"> · {{ $t("offCount", { n: offCount }) }}</template>
        </p>
      </div>
      <v-btn color="primary" variant="flat" rounded="lg" height="40" class="text-none grp-head__add" @click="openAdd">
        <Icon name="material-symbols:add-rounded" size="1.2rem" class="grp-head__btn-icon mr-1" />
        {{ $t("addGroup") }}
      </v-btn>
    </header>

    <v-card class="grp-table" rounded="lg" elevation="0">
      <div class="grp-table__toolbar">
        <v-text-field
          v-model="txtSearch"
          class="grp-table__search"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
          :placeholder="$t('searchGroupHint')"
          :aria-label="$t('Search')"
        >
          <template #prepend-inner>
            <Icon name="material-symbols:search-rounded" size="1.25rem" class="grp-table__search-icon" />
          </template>
        </v-text-field>
        <v-select v-model="filterStatus" class="grp-table__filter" :items="statusItems" :label="$t('status')" variant="outlined" density="compact" rounded="lg" color="primary" hide-details clearable />
        <v-btn v-if="hasFilter" variant="text" color="primary" rounded="lg" class="text-none" @click="clearFilters">
          {{ $t("clearFilter") }}
        </v-btn>
      </div>

      <v-data-table
        class="grp-table__grid"
        :headers="headers"
        :items="filteredList"
        :items-per-page="-1"
        :hide-default-header="mobile"
        :sort-by="[{ key: 'GROUP_ORDER', order: 'asc' }]"
        item-value="GROUP_ID"
        density="comfortable"
        hide-default-footer
      >
        <template v-if="mobile" #item="{ item }: any">
          <tr class="grp-row-mobile">
            <td>
              <div class="grp-name">
                <span class="grp-order">{{ item.GROUP_ORDER }}</span>
                <div class="grp-name__text">
                  <span class="grp-name__title">{{ item.GROUP_NAME }}</span>
                  <span class="grp-row-mobile__meta">
                    <span :class="['grp-status', { 'grp-status--off': !isActive(item) }]">{{ isActive(item) ? $t("statusOn") : $t("statusOff") }}</span>
                    <nuxt-link v-if="systemsOf(item)" :to="systemsLink(item)" class="grp-systems">
                      {{ $t("groupSystemCount", { n: systemsOf(item) }, systemsOf(item)) }}
                    </nuxt-link>
                    <span v-else class="grp-muted">{{ $t("noSystemsInGroup") }}</span>
                  </span>
                </div>
              </div>
            </td>
            <td class="text-end grp-row-mobile__action">
              <group-row-actions :item="item" :systems="systemsOf(item)" @edit="dialog.openEdit(item)" @toggle="onToggle(item)" @delete="onDelete(item)" />
            </td>
          </tr>
        </template>

        <template #item.GROUP_ORDER="{ item }: any">
          <span class="grp-order">{{ item.GROUP_ORDER }}</span>
        </template>

        <template #item.GROUP_NAME="{ item }: any">
          <div class="grp-name__text">
            <span class="grp-name__title">{{ item.GROUP_NAME }}</span>
          </div>
        </template>

        <template #item.SYSTEMS="{ item }: any">
          <nuxt-link v-if="systemsOf(item)" :to="systemsLink(item)" class="grp-systems">
            {{ $t("groupSystemCount", { n: systemsOf(item) }, systemsOf(item)) }}
          </nuxt-link>
          <span v-else class="grp-muted">{{ $t("noSystemsInGroup") }}</span>
        </template>

        <template #item.GROUP_STATUS="{ item }: any">
          <span :class="['grp-status', { 'grp-status--off': !isActive(item) }]">{{ isActive(item) ? $t("statusOn") : $t("statusOff") }}</span>
        </template>

        <template #item.ACTION="{ item }: any">
          <group-row-actions :item="item" :systems="systemsOf(item)" @edit="dialog.openEdit(item)" @toggle="onToggle(item)" @delete="onDelete(item)" />
        </template>

        <template #no-data>
          <div class="grp-empty">
            <Icon name="material-symbols:category-outline-rounded" size="2.5rem" class="grp-empty__icon" />
            <template v-if="dataList.length == 0">
              <p class="grp-empty__title">{{ $t("noGroupYet") }}</p>
              <v-btn variant="outlined" rounded="lg" class="text-none mt-3 grp-neutral" @click="openAdd">{{ $t("addGroup") }}</v-btn>
            </template>
            <template v-else>
              <p class="grp-empty__title">{{ $t("noGroupFound") }}</p>
              <v-btn variant="outlined" rounded="lg" class="text-none mt-3 grp-neutral" @click="clearFilters">{{ $t("clearFilter") }}</v-btn>
            </template>
          </div>
        </template>
      </v-data-table>
    </v-card>
  </div>

  <group-dialog ref="dialog" @saved="onLoad" />
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

definePageMeta({
  layout: "custom",
  middleware: ["auth", "menu"],
});

const nuxtApp: any = useNuxtApp();
const { t } = useI18n();
const { smAndDown: mobile } = useDisplay();
const projectStore = useProjectStore();

const dataList = ref<ProjectGroupModel[]>([]);
const dialog = ref();

const isActive = (g: ProjectGroupModel) => g.GROUP_STATUS == "A";
const offCount = computed(() => dataList.value.filter((g) => !isActive(g)).length);

// Systems per group, from the system list
const systemCounts = computed(() => {
  const counts = new Map<string, number>();
  for (const p of projectStore.getProjectList) {
    if (p.GROUP_ID == null) continue;
    counts.set(String(p.GROUP_ID), (counts.get(String(p.GROUP_ID)) ?? 0) + 1);
  }
  return counts;
});
const systemsOf = (g: ProjectGroupModel) => systemCounts.value.get(String(g.GROUP_ID)) ?? 0;
const systemsLink = (g: ProjectGroupModel) => ({ path: "/project", query: { group: String(g.GROUP_ID) } });

// Search and filter
const txtSearch = ref("");
const filterStatus = ref<string | null>(null);
const statusItems = computed(() => [
  { value: "A", title: t("statusOn") },
  { value: "U", title: t("statusOff") },
]);
const hasFilter = computed(() => !!txtSearch.value || filterStatus.value != null);
const filteredList = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  return dataList.value.filter((g) => {
    if (filterStatus.value == "A" && !isActive(g)) return false;
    if (filterStatus.value == "U" && isActive(g)) return false;
    return !q || [g.GROUP_NAME, String(g.GROUP_ID)].some((v) => (v ?? "").toLowerCase().includes(q));
  });
});
const clearFilters = () => {
  txtSearch.value = "";
  filterStatus.value = null;
};

const headers = computed<any[]>(() =>
  mobile.value
    ? [
        { title: t("groupName"), key: "GROUP_NAME" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 48 },
      ]
    : [
        { title: t("order"), key: "GROUP_ORDER", align: "start", width: 90 },
        { title: t("groupName"), key: "GROUP_NAME", align: "start" },
        { title: t("systems"), key: "SYSTEMS", align: "start", sortable: false },
        { title: t("status"), key: "GROUP_STATUS", align: "start" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 56 },
      ]
);

onMounted(onLoad);

async function onLoad() {
  nuxtApp.$openLoading();
  await Promise.all([
    projectStore.acGetProjectGroup({ status: "" }),
    projectStore.acGetProjectList({ status: "", type: "" }),
  ]);
  dataList.value = projectStore.getProjecGroup;
  nuxtApp.$closeLoading();
}

// A new group goes after the last one
const openAdd = () => dialog.value.openAdd(Math.max(0, ...dataList.value.map((g) => Number(g.GROUP_ORDER) || 0)) + 1);

function confirmThen(question: string, run: () => Promise<ResponseModel>) {
  nuxtApp
    .$openAlert("Q", question)
    .then(async () => {
      nuxtApp.$openLoading();
      const result = await run();
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(onLoad);
      else nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    })
    .catch(() => {});
}

const loginStore = useLoginStore();
const onToggle = (g: ProjectGroupModel) =>
  confirmThen(isActive(g) ? t("confirmTurnOffGroup", { name: g.GROUP_NAME }) : t("confirmTurnOnGroup", { name: g.GROUP_NAME }), () =>
    projectStore.acInsertProjectGroup({
      group_id: String(g.GROUP_ID),
      group_name: g.GROUP_NAME,
      order: g.GROUP_ORDER,
      status: isActive(g) ? "U" : "A",
      user: loginStore.loginUser?.USER_NAME,
      action: ACTION_CODE.UPDATE,
    })
  );
const onDelete = (g: ProjectGroupModel) => {
  if (systemsOf(g) > 0) return; // the menu item is disabled too
  confirmThen(t("confirmDeleteGroup", { name: g.GROUP_NAME }), () =>
    projectStore.acInsertProjectGroup({ group_id: g.GROUP_ID, action: ACTION_CODE.DELETE })
  );
};
</script>

<style scoped>
.grp-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}
.grp-head__text {
  min-width: 0;
}
.grp-head__title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.grp-head__sub {
  color: var(--color-text-subtle);
  font-variant-numeric: tabular-nums;
}
.grp-head__add {
  margin-left: auto;
}
.grp-head__btn-icon {
  color: inherit;
}
.grp-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}

.grp-table {
  border: 1px solid var(--color-line);
  overflow: hidden;
}
.grp-table__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.grp-table__search {
  flex: 1 1 260px;
  max-width: 360px;
}
.grp-table__search-icon {
  color: var(--color-text-subtle);
}
.grp-table__filter {
  flex: 0 1 180px;
  min-width: 140px;
}

/* Quiet table: overrides the global .v-table styles in vuetify.css */
.grp-table__grid {
  color: var(--color-text-strong) !important;
  font-size: var(--font-size-root) !important;
}
.grp-table__grid :deep(thead) {
  background-color: transparent !important;
}
.grp-table__grid :deep(thead th) {
  background-color: var(--color-surface-page) !important;
  color: var(--color-text-subtle) !important;
  font-size: var(--font-size-small);
  font-weight: 600 !important;
  border-bottom: 1px solid var(--color-line) !important;
  white-space: nowrap;
}
.grp-table__grid :deep(tbody tr) {
  background-color: transparent !important;
}
.grp-table__grid :deep(tbody tr:hover) {
  background-color: var(--color-surface-page) !important;
}
.grp-table__grid :deep(tbody td) {
  border-bottom: 1px solid var(--color-line) !important;
  height: 60px !important;
}
.grp-table__grid :deep(tbody tr:last-child td) {
  border-bottom: 0 !important;
}

.grp-order {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 24px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface-page);
  font-size: var(--font-size-small);
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
}
.grp-name {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.grp-name__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.grp-name__title {
  font-weight: 600;
}
.grp-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
}
.grp-systems {
  color: var(--color-primary);
  text-decoration: none;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.grp-systems:hover {
  text-decoration: underline;
}
.grp-systems:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 2px;
}
.grp-muted {
  color: var(--color-text-subtle);
}
.grp-status {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
  color: var(--color-primary-dark);
  font-size: var(--font-size-small);
  font-weight: 600;
  white-space: nowrap;
}
.grp-status--off {
  background: var(--color-surface-page);
  border: 1px solid var(--color-line);
  color: var(--color-text-subtle);
  font-weight: 400;
}

.grp-row-mobile td {
  padding-top: 10px !important;
  padding-bottom: 10px !important;
}
.grp-row-mobile__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  margin-top: 4px;
  font-size: var(--font-size-small);
}
.grp-row-mobile__action {
  width: 48px;
  vertical-align: top;
}

.grp-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
}
.grp-empty__icon {
  color: var(--color-line-strong);
  margin-bottom: 8px;
}
.grp-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}

@media (max-width: 599px) {
  .grp-head {
    flex-wrap: wrap;
  }
  .grp-head__title {
    font-size: 20px;
  }
  .grp-head__add {
    width: 100%;
    margin-left: 0;
  }
  .grp-table__toolbar {
    padding: 12px;
  }
  .grp-table__search {
    flex: 1 1 100%;
    max-width: none;
  }
  .grp-table__filter {
    flex: 1 1 100%;
  }
}
</style>
