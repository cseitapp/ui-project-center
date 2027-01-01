<template>
  <div class="project-page">
    <header class="project-page__head">
      <div>
        <h1 class="project-page__title">{{ $t("systemInfo") }}</h1>
        <p class="project-page__count">
          {{
            hasFilter
              ? $t("systemCountOf", { n: filteredList.length, total: dataList.length }, dataList.length)
              : $t("systemCount", { n: dataList.length })
          }}
        </p>
      </div>
      <div class="project-page__actions">
        <v-btn
          v-if="canEdit"
          variant="outlined"
          rounded="lg"
          height="40"
          class="text-none project-neutral"
          to="/project/history/all"
        >
          <Icon name="material-symbols:manage-history-rounded" size="1.2rem" class="mr-1" />
          {{ $t("changeHistory") }}
        </v-btn>
        <v-btn
          variant="outlined"
          rounded="lg"
          height="40"
          class="text-none project-neutral"
          :disabled="filteredList.length == 0"
          @click="onExport"
        >
          <Icon name="material-symbols:download-rounded" size="1.2rem" class="mr-1" />
          {{ $t("exportCsv") }}
        </v-btn>
        <v-btn v-if="canEdit" color="primary" variant="flat" rounded="lg" height="40" class="text-none" @click="goToAddNewItem('NEW')">
          <Icon name="material-symbols:add-rounded" size="1.25rem" class="project-page__add-icon mr-1" />
          {{ $t("addNew") }}
        </v-btn>
      </div>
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
          v-model="filterType"
          class="project-table__filter"
          :items="typeItems"
          item-title="TEXT"
          item-value="CODE"
          :label="$t('type')"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
        />
        <v-select
          v-model="filterGroup"
          class="project-table__filter"
          :items="groupItems"
          item-title="TEXT"
          item-value="CODE"
          :label="$t('group')"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
        />
        <v-btn v-if="hasFilter" variant="text" color="primary" rounded="lg" class="text-none" @click="clearFilters">
          {{ $t("clearFilter") }}
        </v-btn>
        <v-btn-toggle
          v-model="view"
          mandatory
          density="compact"
          rounded="lg"
          variant="outlined"
          divided
          class="project-view"
          :aria-label="$t('viewAs')"
        >
          <v-btn value="table" size="small" class="text-none">
            <Icon name="material-symbols:table-rows-outline-rounded" size="1.1rem" class="mr-1" />
            {{ $t("tableView") }}
          </v-btn>
          <v-btn value="group" size="small" class="text-none">
            <Icon name="material-symbols:folder-open-outline-rounded" size="1.1rem" class="mr-1" />
            {{ $t("groupView") }}
          </v-btn>
        </v-btn-toggle>

        <div class="project-table__chips">
          <v-chip-group v-model="filterStatus" mandatory class="project-chips" :aria-label="$t('status')">
            <v-chip
              v-for="c in statusChips"
              :key="c.value"
              :value="c.value"
              variant="outlined"
              size="small"
              class="project-chip"
              selected-class="project-chip--on"
            >
              <span v-if="c.dot" class="project-status__dot mr-2" :class="c.dot" />
              {{ c.title }}
              <span class="project-chip__n">{{ c.n }}</span>
            </v-chip>
          </v-chip-group>
          <v-chip
            variant="outlined"
            size="small"
            :class="['project-chip', { 'project-chip--on': mine }]"
            :aria-pressed="mine"
            @click="mine = !mine"
          >
            <Icon name="material-symbols:person-check-outline-rounded" size="1rem" class="mr-1" />
            {{ $t("myManagedSystems") }}
            <span class="project-chip__n">{{ mineCount }}</span>
          </v-chip>
        </div>
      </div>

      <v-data-table
        v-model:page="page"
        class="project-table__grid"
        :headers="headers"
        :items="rows"
        :group-by="view == 'group' ? groupBy : []"
        :items-per-page="view == 'group' ? -1 : 12"
        :items-per-page-options="[12, 24, 48, { value: -1, title: $t('all') }]"
        :items-per-page-text="$t('itemShowing')"
        :hide-default-header="mobile"
        :hide-default-footer="view == 'group'"
        item-value="PRO_ID"
        density="comfortable"
        hover
        @click:row="onRowClick"
      >
        <template #group-header="{ item, columns, toggleGroup, isGroupOpen }: any">
          <tr class="project-group">
            <td :colspan="columns.length">
              <button
                type="button"
                class="project-group__btn"
                :aria-expanded="isGroupOpen(item)"
                @click="toggleGroup(item)"
              >
                <Icon
                  :name="isGroupOpen(item) ? 'material-symbols:expand-more-rounded' : 'material-symbols:chevron-right-rounded'"
                  size="1.2rem"
                />
                <span class="project-group__name">{{ groupLabel(item.value) }}</span>
                <span class="project-group__n">{{ item.items.length }}</span>
              </button>
            </td>
          </tr>
        </template>

        <template v-if="mobile" #item="{ item }: any">
          <tr class="project-row-mobile" @click="goToProjectDetail(item.PRO_ID)">
            <td>
              <div class="project-name">
                <span class="project-name__icon">
                  <Icon :name="item.PRO_ICON || 'gg:website'" size="1.25rem" />
                </span>
                <div class="project-name__text">
                  <span class="project-name__row">
                    <nuxt-link :to="'/project/details/' + item.PRO_ID" class="project-name__la" @click.stop>
                      {{ nameOf(item) }}
                    </nuxt-link>
                    <span v-if="isClosed(item)" class="closed-tag" :title="item.CLOSE_REASON || undefined">
                      <Icon name="material-symbols:lock-outline-rounded" size="0.85rem" />
                      {{ $t("closedTag") }}
                    </span>
                  </span>
                  <span class="project-row-mobile__meta">
                    <span class="project-code">{{ item.PRO_ID }}</span>
                    <span v-if="statusOf(item.PRO_STATUS)" class="project-status">
                      <span class="project-status__dot" :class="statusOf(item.PRO_STATUS)?.CLASS?.replace('text-', 'bg-')" />
                      {{ statusOf(item.PRO_STATUS)?.TEXT }}
                    </span>
                    <span v-if="statsOf(item)" class="project-num--plain">
                      {{ $t("usersShort", { n: statsOf(item)!.USER_COUNT }) }} ·
                      {{ $t("sessionsShort", { n: statsOf(item)!.ACTIVE_SESSIONS }) }}
                    </span>
                    <span v-if="statsOf(item)?.ONLINE_USERS" class="project-online">
                      <span class="project-online__dot" aria-hidden="true" />
                      {{ $t("onlineUserCount", { n: statsOf(item)!.ONLINE_USERS }, statsOf(item)!.ONLINE_USERS!) }}
                    </span>
                  </span>
                </div>
              </div>
            </td>
            <td class="text-end project-row-mobile__action">
              <project-row-actions
                :can-edit="canEdit"
                :can-delete="canDelete(item)"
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
              <span class="project-name__row">
                <nuxt-link :to="'/project/details/' + item.PRO_ID" class="project-name__la" @click.stop>
                  {{ item.PRO_NAME_LA }}
                </nuxt-link>
                <span v-if="isClosed(item)" class="closed-tag" :title="item.CLOSE_REASON || undefined">
                  <Icon name="material-symbols:lock-outline-rounded" size="0.85rem" />
                  {{ $t("closedTag") }}
                </span>
              </span>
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

        <template #item.USER_COUNT="{ item }: any">
          <nuxt-link
            v-if="statsOf(item)"
            :to="'/project/user/' + item.PRO_ID"
            class="project-num"
            :aria-label="$t('usersOf', { n: item.USER_COUNT, name: nameOf(item) })"
            @click.stop
          >
            {{ item.USER_COUNT }}
          </nuxt-link>
          <span v-else class="project-num--plain">—</span>
        </template>

        <template #item.ACTIVE_SESSIONS="{ item }: any">
          <nuxt-link
            v-if="statsOf(item)"
            :to="'/project/session/' + item.PRO_ID"
            class="project-num"
            :title="item.LAST_ACTIVE_AT ? $t('lastActiveAt', { at: item.LAST_ACTIVE_AT }) : ''"
            :aria-label="$t('sessionsOf', { n: item.ACTIVE_SESSIONS, name: nameOf(item) })"
            @click.stop
          >
            {{ item.ACTIVE_SESSIONS }}
          </nuxt-link>
          <span v-else class="project-num--plain">—</span>
          <nuxt-link
            v-if="item.ONLINE_USERS > 0"
            :to="{ path: '/project/session/' + item.PRO_ID, query: { status: 'O' } }"
            class="project-online"
            @click.stop
          >
            <span class="project-online__dot" aria-hidden="true" />
            {{ $t("onlineUserCount", { n: item.ONLINE_USERS }, item.ONLINE_USERS) }}
          </nuxt-link>
        </template>

        <template #item.PRO_STATUS="{ item }: any">
          <span v-if="statusOf(item.PRO_STATUS)" class="project-status">
            <span class="project-status__dot" :class="statusOf(item.PRO_STATUS)?.CLASS?.replace('text-', 'bg-')" />
            {{ statusOf(item.PRO_STATUS)?.TEXT }}
          </span>
        </template>

        <template #item.ACTION="{ item }: any">
          <project-row-actions
            :can-edit="canEdit"
            :can-delete="canDelete(item)"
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
              <v-btn v-if="canEdit" variant="outlined" rounded="lg" class="text-none mt-3 project-neutral" @click="goToAddNewItem('NEW')">
                {{ $t("addNew") }}
              </v-btn>
            </template>
            <template v-else>
              <p class="project-empty__title">{{ $t("noSystemFound") }}</p>
              <v-btn variant="outlined" rounded="lg" class="text-none mt-3 project-neutral" @click="clearFilters">
                {{ $t("clearFilter") }}
              </v-btn>
            </template>
          </div>
        </template>
      </v-data-table>
    </v-card>
  </div>

  <project-delete-dialog ref="deleteDialog" @deleted="onLoadProjectList" />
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
const { t, locale } = useI18n();
const { smAndDown: mobile } = useDisplay();

const projectStore = useProjectStore();
const loginStore = useLoginStore();
const utilStore = useUtilStore();

const canEdit = computed(() => loginStore.isAdmin || loginStore.isDev);
// CSE Community itself is never deleted from here
const canDelete = (p: ProjectListModel) => canEdit.value && p.PRO_ID != nuxtApp.$env.projectID;
const dataList = ref<ProjectListModel[]>([]);
const stats = ref<Map<string, ProjectStatsModel>>(new Map());
const managers = ref<ProjectManagerModel[]>([]);
const deleteDialog = ref();

const en = computed(() => locale.value == "en");
const nameOf = (p: ProjectListModel) => (en.value ? p.PRO_NAME_EN || p.PRO_NAME_LA : p.PRO_NAME_LA);
const statsOf = (p: ProjectListModel) => stats.value.get(p.PRO_ID) ?? null;

// ---- Filters, kept in the URL (?q=&status=&type=&group=&mine=1&view=group) ----
const statusItems = computed(() => projectStore.getProjectStatus);
const typeItems = computed(() => projectStore.getProjectType);
const start = filterFromQuery(
  route.query,
  statusItems.value.map((s) => s.CODE),
  typeItems.value.map((s) => s.CODE)
);
const txtSearch = ref(start.q);
const filterStatus = ref<string>(start.status ?? "all");
const filterType = ref<string | null>(start.type);
const filterGroup = ref<number | null>(start.group);
const mine = ref(start.mine);
const view = ref<string>(start.view);
const page = ref(1);

const groupItems = computed(() => {
  const seen = new Map<number, ProjectListModel>();
  for (const p of dataList.value) {
    if (p.GROUP_ID != null && !seen.has(p.GROUP_ID)) seen.set(p.GROUP_ID, p);
  }
  return [...seen.values()]
    .sort((a, b) => (a.GROUP_ORDER ?? 0) - (b.GROUP_ORDER ?? 0))
    .map((p) => ({ CODE: p.GROUP_ID, TEXT: p.GROUP_NAME }));
});

const myIds = computed(() => managedBy(managers.value, loginStore.loginUser?.USER_NAME));
const filter = computed<ProjectFilter>(() => ({
  q: txtSearch.value,
  status: filterStatus.value == "all" ? null : filterStatus.value,
  type: filterType.value,
  group: filterGroup.value,
  only: mine.value ? myIds.value : null,
}));
const hasFilter = computed(
  () => !!(txtSearch.value ?? "").trim() || filterStatus.value != "all" || filterType.value != null || filterGroup.value != null || mine.value
);
const filteredList = computed(() => dataList.value.filter((p) => matchesProject(p, filter.value)));
const statusChips = computed(() => {
  const n = countStatuses(dataList.value, filter.value);
  return [
    { value: "all", title: t("all"), n: n.all ?? 0, dot: "" },
    ...statusItems.value.map((s) => ({ value: s.CODE, title: s.TEXT, n: n[s.CODE] ?? 0, dot: s.CLASS?.replace("text-", "bg-") ?? "" })),
  ];
});
const mineCount = computed(() => dataList.value.filter((p) => matchesProject(p, { ...filter.value, only: myIds.value })).length);

watch([txtSearch, filterStatus, filterType, filterGroup, mine, view], () => {
  page.value = 1;
  const query = filterToQuery({
    q: txtSearch.value ?? "",
    status: filterStatus.value == "all" ? null : filterStatus.value,
    type: filterType.value,
    group: filterGroup.value,
    mine: mine.value,
    view: view.value,
  });
  navigateTo({ query }, { replace: true });
});
const clearFilters = () => {
  txtSearch.value = "";
  filterStatus.value = "all";
  filterType.value = null;
  filterGroup.value = null;
  mine.value = false;
};

// Rows carry their counts so the count columns can sort; the group key sorts groups by their order
const NO_GROUP = "9999|";
const rows = computed(() =>
  filteredList.value.map((p) => {
    const s = statsOf(p);
    return {
      ...p,
      USER_COUNT: s?.USER_COUNT ?? -1,
      ACTIVE_SESSIONS: s?.ACTIVE_SESSIONS ?? -1,
      LAST_ACTIVE_AT: s?.LAST_ACTIVE_AT ?? null,
      ONLINE_USERS: s?.ONLINE_USERS ?? null,
      GROUP_KEY: p.GROUP_ID != null ? `${String(p.GROUP_ORDER ?? 0).padStart(4, "0")}|${p.GROUP_NAME ?? ""}` : NO_GROUP,
    };
  })
);
const groupBy = [{ key: "GROUP_KEY", order: "asc" as const }];
const groupLabel = (key: string) => (key == NO_GROUP ? t("noGroup") : String(key).slice(5));

const allHeaders = computed(() => [
  { title: t("system"), key: "PRO_NAME_LA", align: "start" },
  { title: t("id"), key: "PRO_ID", align: "start" },
  ...(view.value == "group" ? [] : [{ title: t("group"), key: "GROUP_NAME", align: "start" }]),
  { title: t("type"), key: "PRO_TYPE", align: "start" },
  { title: t("Address"), key: "ADDRESS", align: "start", sortable: false },
  ...(canEdit.value
    ? [
        { title: t("usersColumn"), key: "USER_COUNT", align: "end" },
        { title: t("sessionsColumn"), key: "ACTIVE_SESSIONS", align: "end" },
      ]
    : []),
  { title: t("status"), key: "PRO_STATUS", align: "start" },
  { title: "", key: "ACTION", align: "end", sortable: false, width: 56 },
]);
const MOBILE_KEYS = ["PRO_NAME_LA", "ACTION"];
const headers = computed<any[]>(() =>
  mobile.value ? allHeaders.value.filter((h) => MOBILE_KEYS.includes(h.key)) : allHeaders.value
);

const typeOf = (code: string) => utilStore.acGetCodetoText(projectStore.getProjectType, code);
const statusOf = (code: string) => utilStore.acGetCodetoText(projectStore.getProjectStatus, code);

// ---- CSV of the filtered list, headings in the chosen language ----
const onExport = () => {
  const managerNames = (id: string) =>
    managers.value
      .filter((m) => m.PRO_ID == id && (m.MN_STATUS ?? "A") == "A")
      .map((m) => (en.value ? m.FULL_NAME_EN || m.FULL_NAME_LA : m.FULL_NAME_LA) || m.USER_NAME)
      .join(", ");
  const head = [t("id"), t("nameLa"), t("nameEn"), t("group"), t("type"), t("status"), t("closeReason"), t("Address"),
    ...(canEdit.value ? [t("usersColumn"), t("activeSessions")] : []), t("systemManagers")];
  const body = filteredList.value.map((p) => {
    const s = statsOf(p);
    return [p.PRO_ID, p.PRO_NAME_LA, p.PRO_NAME_EN, p.GROUP_NAME, typeOf(p.PRO_TYPE)?.TEXT, statusOf(p.PRO_STATUS)?.TEXT, isClosed(p) ? p.CLOSE_REASON ?? "" : "", p.ADDRESS,
      ...(canEdit.value ? [s?.USER_COUNT ?? "", s?.ACTIVE_SESSIONS ?? ""] : []), managerNames(p.PRO_ID)];
  });
  const url = URL.createObjectURL(new Blob([toCsv(head, body)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "systems.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

onMounted(onLoadProjectList);

async function onLoadProjectList() {
  nuxtApp.$openLoading();
  const [, statsResult, managerResult] = await Promise.all([
    projectStore.acGetProjectList({ status: "", type: "" }),
    canEdit.value ? projectService.stats() : Promise.resolve(null),
    projectService.managers({ project_id: "", status: "" }),
  ]);
  dataList.value = projectStore.getProjectList;
  stats.value = new Map(dataOf<ProjectStatsModel>(statsResult as ResponseModel).map((s) => [s.PRO_ID, s]));
  managers.value = dataOf<ProjectManagerModel>(managerResult as ResponseModel);
  nuxtApp.$closeLoading();
}

const onRowClick = (_e: Event, row: any) => goToProjectDetail(row.item.PRO_ID);
const goToAddNewItem = (id: string) => nuxtApp.$router.push("/project/addNew/" + id);
const goToProjectDetail = (id: string) => nuxtApp.$router.push("/project/details/" + id);
const onDeleteItem = (item: ProjectListModel) => deleteDialog.value.show(item, statsOf(item));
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
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.project-page__actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}
.project-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.project-view {
  margin-left: auto;
}
.project-view :deep(.v-btn) {
  border-color: var(--color-line-strong);
}
.project-view :deep(.v-btn--active) {
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
  color: var(--color-primary-dark);
}
.project-table__chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  width: 100%;
}
.project-chips :deep(.v-slide-group__content) {
  gap: 6px;
}
.project-chip {
  margin: 0 !important;
  border-color: var(--color-line-strong) !important;
  border-radius: 8px !important;
  color: var(--color-text-strong) !important;
}
.project-chip--on {
  border-color: var(--color-primary) !important;
  background: color-mix(in srgb, var(--color-primary) 8%, transparent) !important;
  color: var(--color-primary-dark) !important;
  font-weight: 600;
}
.project-chip__n {
  margin-left: 6px;
  font-variant-numeric: tabular-nums;
  opacity: 0.75;
}
.project-num {
  display: inline-block;
  min-width: 28px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--color-primary);
  text-decoration: none;
}
.project-num:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.project-num:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 2px;
}
.project-online {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 5px;
  font-size: var(--font-size-small);
  font-weight: 600;
  white-space: nowrap;
  color: rgb(var(--v-theme-success));
  text-decoration: none;
}
.project-row-mobile__meta .project-online {
  display: inline-flex;
}
a.project-online:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.project-online__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: rgb(var(--v-theme-success));
}
.project-num--plain {
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
}
.project-group td {
  height: 44px !important;
  background: var(--color-surface-page);
  cursor: default;
}
.project-group__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: 0;
  background: none;
  font-weight: 600;
  color: var(--color-text-strong);
  cursor: pointer;
}
.project-group__btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 4px;
}
.project-group__n {
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  font-size: var(--font-size-small);
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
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
.project-name__row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
/* A closed system: login refuses everyone but its ADMIN and DEV */
.closed-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex: none;
  padding: 0 6px;
  height: 20px;
  border: 1px solid rgb(var(--v-theme-warning), 0.6);
  border-radius: 6px;
  background: rgb(var(--v-theme-warning), 0.1);
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text-strong);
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
  .project-page__head {
    flex-wrap: wrap;
  }
  .project-page__title {
    font-size: 20px;
  }
  .project-page__actions {
    width: 100%;
  }
  .project-page__actions > * {
    flex: 1;
  }
  .project-view {
    margin-left: 0;
    flex: 1 1 100%;
  }
  .project-view :deep(.v-btn) {
    flex: 1;
  }
  .project-table__toolbar {
    padding: 12px;
  }
  .project-table__search {
    flex: 1 1 100%;
    max-width: none;
  }
  .project-table__filter {
    flex: 1 1 calc(50% - 6px);
    min-width: 0;
  }
}
</style>
