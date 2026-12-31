<template>
  <div class="emp-page">
    <header class="emp-head">
      <div class="emp-head__text">
        <h1 class="emp-head__title">{{ $t("empMgrTitle") }}</h1>
        <p class="emp-head__sub">
          {{
            hasFilter
              ? $t("empMgrCountOf", { n: filteredList.length, total: dataList.length }, dataList.length)
              : $t("empMgrCount", { n: dataList.length }, dataList.length)
          }}
        </p>
      </div>
      <v-btn color="primary" variant="flat" rounded="lg" height="40" class="text-none emp-head__add" @click="searchModal = true">
        <Icon name="material-symbols:add-rounded" size="1.2rem" class="emp-head__btn-icon mr-1" />
        {{ $t("addEmpMgr") }}
      </v-btn>
    </header>

    <v-card class="emp-table" rounded="lg" elevation="0">
      <div class="emp-table__toolbar">
        <v-text-field
          v-model="txtSearch"
          class="emp-table__search"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
          :placeholder="$t('searchUserHint')"
          :aria-label="$t('Search')"
        >
          <template #prepend-inner>
            <Icon name="material-symbols:search-rounded" size="1.25rem" class="emp-table__search-icon" />
          </template>
        </v-text-field>
        <v-autocomplete v-model="filterBranch" class="emp-table__filter" :items="branchItems" :label="$t('branch')" v-bind="FILTER" />
        <v-autocomplete v-model="filterSection" class="emp-table__filter" :items="sectionItems" :label="$t('section')" v-bind="FILTER" />
        <v-autocomplete v-model="filterPosition" class="emp-table__filter" :items="positionItems" :label="$t('position')" v-bind="FILTER" />
        <v-btn v-if="hasFilter" variant="text" color="primary" rounded="lg" class="text-none" @click="clearFilters">
          {{ $t("clearFilter") }}
        </v-btn>
      </div>

      <v-data-table
        class="emp-table__grid"
        :headers="headers"
        :items="filteredList"
        :items-per-page="25"
        :items-per-page-text="$t('itemShowing')"
        :hide-default-header="mobile"
        item-value="USER_NAME"
        density="comfortable"
        hover
        @click:row="(_e: any, { item }: any) => openDetails(item)"
      >
        <template v-if="mobile" #item="{ item }: any">
          <tr class="emp-row-mobile" @click="openDetails(item)">
            <td>
              <div class="emp-cell">
                <base-avatar :picture="item.PICTURE" size="40" />
                <div class="emp-cell__text">
                  <span class="emp-cell__name">{{ nameOf(item) }}</span>
                  <span class="emp-cell__code">{{ item.USER_NAME }}</span>
                  <span class="emp-row-mobile__meta">{{ [posOf(item), secOf(item), brOf(item)].filter(Boolean).join(" · ") }}</span>
                </div>
              </div>
            </td>
            <td class="text-end emp-row-mobile__action">
              <employee-row-actions @open="openDetails(item)" @remove="onRemoveAll(item)" />
            </td>
          </tr>
        </template>

        <template #item.FULL_NAME_LA="{ item }: any">
          <div class="emp-cell">
            <base-avatar :picture="item.PICTURE" size="36" />
            <div class="emp-cell__text">
              <span class="emp-cell__name">{{ nameOf(item) }}</span>
              <span class="emp-cell__code">{{ item.USER_NAME }}</span>
            </div>
          </div>
        </template>

        <template #item.POS_NAME="{ item }: any">
          <div class="two-line">
            <span>{{ posOf(item) || "—" }}</span>
            <span class="two-line__sub">{{ item.POS_DESC }}</span>
          </div>
        </template>

        <template #item.SEC_NAME="{ item }: any">
          <div class="two-line">
            <span>{{ secOf(item) || "—" }}</span>
            <span class="two-line__sub">{{ item.TEAM_NAME }}</span>
          </div>
        </template>

        <template #item.BR_NAME="{ item }: any">
          {{ brOf(item) || "—" }}
        </template>

        <template #item.ACTION="{ item }: any">
          <employee-row-actions @open="openDetails(item)" @remove="onRemoveAll(item)" />
        </template>

        <template #no-data>
          <div class="emp-empty">
            <Icon name="material-symbols:badge-outline-rounded" size="2.5rem" class="emp-empty__icon" />
            <template v-if="dataList.length == 0">
              <p class="emp-empty__title">{{ $t("noEmpMgrYet") }}</p>
              <v-btn variant="outlined" rounded="lg" class="text-none mt-3 emp-neutral" @click="searchModal = true">{{ $t("addEmpMgr") }}</v-btn>
            </template>
            <template v-else>
              <p class="emp-empty__title">{{ $t("noEmpMgrFound") }}</p>
              <v-btn variant="outlined" rounded="lg" class="text-none mt-3 emp-neutral" @click="clearFilters">{{ $t("clearFilter") }}</v-btn>
            </template>
          </div>
        </template>
      </v-data-table>
    </v-card>
  </div>

  <org-search-employee-dialog
    v-model="searchModal"
    :title="$t('addEmpMgr')"
    :marked="dataList.map((e) => e.USER_NAME)"
    @select="openDetails"
  />
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

definePageMeta({
  layout: "custom",
  middleware: ["auth", "menu"],
});

const nuxtApp: any = useNuxtApp();
const router = useRouter();
const { t, locale } = useI18n();
const { smAndDown: mobile } = useDisplay();
const orgStore = useOrgStore();

const dataList = ref<OrgManagementListModel[]>([]);
const searchModal = ref(false);

const en = computed(() => locale.value == "en");
const nameOf = (e: OrgManagementListModel) => (en.value ? e.FULL_NAME_EN || e.FULL_NAME_LA : e.FULL_NAME_LA);
const posOf = (e: OrgManagementListModel) => (en.value ? e.POS_NAME_EN || e.POS_NAME : e.POS_NAME);
const secOf = (e: OrgManagementListModel) => (en.value ? e.SEC_NAME_EN || e.SEC_NAME : e.SEC_NAME);
const brOf = (e: OrgManagementListModel) => (en.value ? e.BR_NAME_EN || e.BR_NAME : e.BR_NAME);

// Filters: choices come from the people in the list
const FILTER = {
  variant: "outlined",
  density: "compact",
  rounded: "lg",
  color: "primary",
  hideDetails: true,
  clearable: true,
} as const;
const txtSearch = ref("");
const filterBranch = ref<string | null>(null);
const filterSection = ref<string | null>(null);
const filterPosition = ref<string | null>(null);

const choices = (pick: (e: OrgManagementListModel) => string | undefined) =>
  [...new Set(dataList.value.map(pick).filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b));
const branchItems = computed(() => choices(brOf));
const sectionItems = computed(() =>
  choices((e) => (!filterBranch.value || brOf(e) == filterBranch.value ? secOf(e) : undefined))
);
const positionItems = computed(() => choices(posOf));
watch(filterBranch, () => {
  if (filterSection.value && !sectionItems.value.includes(filterSection.value)) filterSection.value = null;
});
// The names change language with the page, so the picked ones no longer match
watch(locale, () => clearFilters());

const hasFilter = computed(() => !!txtSearch.value || !!filterBranch.value || !!filterSection.value || !!filterPosition.value);
const filteredList = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  return dataList.value.filter((e) => {
    if (filterBranch.value && brOf(e) != filterBranch.value) return false;
    if (filterSection.value && secOf(e) != filterSection.value) return false;
    if (filterPosition.value && posOf(e) != filterPosition.value) return false;
    return !q || [e.USER_NAME, e.FULL_NAME_LA, e.FULL_NAME_EN].some((v) => (v ?? "").toLowerCase().includes(q));
  });
});
const clearFilters = () => {
  txtSearch.value = "";
  filterBranch.value = null;
  filterSection.value = null;
  filterPosition.value = null;
};

const headers = computed<any[]>(() =>
  mobile.value
    ? [
        { title: t("employee"), key: "FULL_NAME_LA" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 48 },
      ]
    : [
        { title: t("employee"), key: "FULL_NAME_LA", align: "start" },
        { title: t("position"), key: "POS_NAME", align: "start" },
        { title: t("section"), key: "SEC_NAME", align: "start" },
        { title: t("branch"), key: "BR_NAME", align: "start" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 56 },
      ]
);

onMounted(onLoad);

async function onLoad() {
  nuxtApp.$openLoading();
  await orgStore.acGetOrgManagementList({ user_name: "", pos_id: "", team_id: "", section_id: "", branch_code: "" });
  dataList.value = orgStore.getOrgManagementList;
  nuxtApp.$closeLoading();
}

const openDetails = (e: { USER_NAME: string }) => router.push("/manage/employee/details/" + e.USER_NAME);

// Deletes every row that gives this person access, one by one; stops at the first refusal
const onRemoveAll = (e: OrgManagementListModel) => {
  nuxtApp
    .$openAlert("Q", t("confirmRemoveAllAccess", { name: nameOf(e) }))
    .then(async () => {
      nuxtApp.$openLoading();
      await orgStore.acGetOrgManagementDetail({ user_name: e.USER_NAME });
      const rows = orgStore.getOrgManagementDetail.filter((d) => d.USER_NAME?.toLowerCase() == e.USER_NAME.toLowerCase());
      if (rows.length == 0) {
        nuxtApp.$closeLoading();
        nuxtApp.$openAlert("W", t("noAccessToRemove")).then(onLoad);
        return;
      }
      const result: any = await orgStore.acInsertOrgManagementList(rows.map((d) => ({ id: d.ID, action: ACTION_CODE.DELETE })));
      nuxtApp.$closeLoading();
      // Reload after an error too: the rows before it are already gone
      nuxtApp.$openAlert(result.ERROR_CODE == "00" ? "S" : "E", result.ERROR_CODE + ": " + result.ERROR_DESC).then(onLoad);
    })
    .catch(() => {});
};
</script>

<style scoped>
.emp-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}
.emp-head__text {
  min-width: 0;
}
.emp-head__title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.emp-head__sub {
  color: var(--color-text-subtle);
  font-variant-numeric: tabular-nums;
}
.emp-head__add {
  margin-left: auto;
}
.emp-head__btn-icon {
  color: inherit;
}
.emp-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}

.emp-table {
  border: 1px solid var(--color-line);
  overflow: hidden;
}
.emp-table__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.emp-table__search {
  flex: 1 1 240px;
  max-width: 320px;
}
.emp-table__search-icon {
  color: var(--color-text-subtle);
}
.emp-table__filter {
  flex: 0 1 200px;
  min-width: 150px;
}

/* Quiet table: overrides the global .v-table styles in vuetify.css */
.emp-table__grid {
  color: var(--color-text-strong) !important;
  font-size: var(--font-size-root) !important;
}
.emp-table__grid :deep(thead) {
  background-color: transparent !important;
}
.emp-table__grid :deep(thead th) {
  background-color: var(--color-surface-page) !important;
  color: var(--color-text-subtle) !important;
  font-size: var(--font-size-small);
  font-weight: 600 !important;
  border-bottom: 1px solid var(--color-line) !important;
  white-space: nowrap;
}
.emp-table__grid :deep(tbody tr) {
  background-color: transparent !important;
  cursor: pointer;
}
.emp-table__grid :deep(tbody tr:hover) {
  background-color: var(--color-surface-page) !important;
}
.emp-table__grid :deep(tbody td) {
  border-bottom: 1px solid var(--color-line) !important;
  height: 64px !important;
}
.emp-table__grid :deep(.v-data-table-footer) {
  border-top: 0;
  color: var(--color-text-subtle);
  font-size: var(--font-size-small);
}

.emp-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.emp-cell__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.emp-cell__name {
  font-weight: 600;
}
.emp-cell__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.two-line {
  display: flex;
  flex-direction: column;
}
.two-line__sub {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}

.emp-row-mobile td {
  padding-top: 10px !important;
  padding-bottom: 10px !important;
}
.emp-row-mobile .emp-cell {
  align-items: flex-start;
}
.emp-row-mobile__meta {
  margin-top: 2px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.emp-row-mobile__action {
  width: 48px;
  vertical-align: top;
}

.emp-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
}
.emp-empty__icon {
  color: var(--color-line-strong);
  margin-bottom: 8px;
}
.emp-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}

@media (max-width: 599px) {
  .emp-head {
    flex-wrap: wrap;
  }
  .emp-head__title {
    font-size: 20px;
  }
  .emp-head__add {
    width: 100%;
    margin-left: 0;
  }
  .emp-table__toolbar {
    padding: 12px;
  }
  .emp-table__search {
    flex: 1 1 100%;
    max-width: none;
  }
  .emp-table__filter {
    flex: 1 1 100%;
  }
}
</style>
