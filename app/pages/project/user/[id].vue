<template>
  <div class="users-page">
    <nuxt-link :to="backTo" class="users-page__back">
      <Icon name="material-symbols:arrow-back-rounded" size="1.1rem" />
      {{ systemName || $t("backToList") }}
    </nuxt-link>

    <header class="users-head">
      <span class="users-head__icon">
        <Icon :name="item?.PRO_ICON || 'gg:website'" size="1.6rem" />
      </span>
      <div class="users-head__text">
        <div class="users-head__title-row">
          <h1 class="users-head__title">{{ $t("systemUsers") }}</h1>
          <span v-if="item" class="users-head__code">{{ item.PRO_ID }}</span>
        </div>
        <p class="users-head__sub">
          {{
            hasFilter
              ? $t("userCountOf", { n: filteredList.length, total: dataList.length }, dataList.length)
              : $t("userCount", { n: dataList.length }, dataList.length)
          }}
        </p>
      </div>
      <div class="users-head__actions">
        <v-btn
          variant="outlined"
          rounded="lg"
          height="40"
          class="text-none users-head__neutral"
          @click="employeeModal = true"
        >
          <Icon name="material-symbols:person-search-outline-rounded" size="1.2rem" class="mr-1" />
          {{ $t("searchEmployee") }}
        </v-btn>
        <v-menu location="bottom end">
          <template #activator="{ props: addMenu }">
            <v-btn v-bind="addMenu" color="primary" variant="flat" rounded="lg" height="40" class="text-none">
              <Icon name="material-symbols:person-add-outline-rounded" size="1.2rem" class="users-head__btn-icon mr-1" />
              {{ $t("addUser") }}
              <Icon name="material-symbols:expand-more-rounded" size="1.2rem" class="users-head__btn-icon ml-1" />
            </v-btn>
          </template>
          <v-list density="compact" rounded="lg" min-width="200">
            <v-list-item @click="userRoleDialog.openNew()">
              <template #prepend>
                <Icon name="material-symbols:person-add-outline-rounded" class="mr-3" />
              </template>
              <v-list-item-title>{{ $t("addOneUser") }}</v-list-item-title>
            </v-list-item>
            <v-list-item @click="bulkAdd.show()">
              <template #prepend>
                <Icon name="material-symbols:group-add-outline-rounded" class="mr-3" />
              </template>
              <v-list-item-title>{{ $t("addManyUsers") }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </div>
    </header>

    <v-tabs v-model="tab" color="primary" density="comfortable" class="users-tabs">
      <v-tab value="users" class="text-none">
        {{ $t("usersColumn") }}
        <span class="users-tabs__count">{{ dataList.length }}</span>
      </v-tab>
      <v-tab value="log" class="text-none">{{ $t("history") }}</v-tab>
    </v-tabs>

    <div role="tabpanel" :aria-label="tab == 'log' ? $t('history') : $t('usersColumn')">
    <base-action-log v-if="tab == 'log' && item" v-model:user="logUser" :people="dataList" :loader="loadLog" />
    <v-card v-else class="users-table" rounded="lg" elevation="0">
      <div v-if="selected.length" class="users-bulk" role="toolbar" :aria-label="$t('selectedCount', { n: selected.length }, selected.length)">
        <span class="users-bulk__count">{{ $t("selectedCount", { n: selected.length }, selected.length) }}</span>
        <v-btn variant="outlined" rounded="lg" class="text-none users-head__neutral" @click="bulkRole.show(selectedRows)">
          <Icon name="material-symbols:shield-person-outline-rounded" size="1.15rem" class="mr-1" />
          {{ $t("changeRole") }}
        </v-btn>
        <v-btn v-if="loginStore.isAdmin" variant="outlined" rounded="lg" class="text-none users-head__neutral" @click="onBulkReset">
          <Icon name="material-symbols:phonelink-erase-rounded" size="1.15rem" class="mr-1" />
          {{ $t("resetDevice") }}
        </v-btn>
        <v-btn variant="outlined" rounded="lg" class="text-none users-bulk__danger" @click="onBulkRemove">
          <Icon name="material-symbols:person-remove-outline-rounded" size="1.15rem" class="mr-1" />
          {{ $t("removeFromSystem") }}
        </v-btn>
        <v-btn variant="text" rounded="lg" class="text-none users-bulk__clear" @click="selected = []">
          {{ $t("clearSelection") }}
        </v-btn>
      </div>
      <div v-else class="users-table__toolbar">
        <v-text-field
          v-model="txtSearch"
          class="users-table__search"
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
            <Icon name="material-symbols:search-rounded" size="1.25rem" class="users-table__search-icon" />
          </template>
        </v-text-field>

        <v-select
          v-model="filterRole"
          class="users-table__filter"
          :items="roleItems"
          :label="$t('role')"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
        />
        <v-select
          v-model="filterBranch"
          class="users-table__filter"
          :items="branchItems"
          :label="$t('branch')"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
        />
        <v-select
          v-model="filterSection"
          class="users-table__filter"
          :items="sectionItems"
          :label="$t('section')"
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
        <div class="users-table__status">
          <v-chip-group v-model="filterStatus" mandatory class="users-chips" :aria-label="$t('loginStatus')">
            <v-chip
              v-for="c in statusChips"
              :key="c.value"
              :value="c.value"
              variant="outlined"
              size="small"
              class="users-chip"
              selected-class="users-chip--on"
            >
              {{ c.title }}
              <span class="users-chip__n">{{ c.n }}</span>
            </v-chip>
          </v-chip-group>
          <v-btn
            variant="outlined"
            rounded="lg"
            size="small"
            height="32"
            class="text-none users-head__neutral users-table__export"
            :disabled="filteredList.length == 0"
            @click="onExport"
          >
            <Icon name="material-symbols:download-rounded" size="1.1rem" class="mr-1" />
            {{ $t("exportCsv") }}
          </v-btn>
        </div>
      </div>

      <v-data-table
        v-model:page="page"
        v-model="selected"
        show-select
        class="users-table__grid"
        :headers="headers"
        :items="filteredList"
        :items-per-page="12"
        :items-per-page-options="[12, 24, 48]"
        :items-per-page-text="$t('itemShowing')"
        :hide-default-header="mobile"
        item-value="ID"
        density="comfortable"
      >
        <template v-if="mobile" #item="{ item, internalItem, isSelected, toggleSelect }: any">
          <tr class="user-row-mobile">
            <td class="user-row-mobile__check">
              <v-checkbox-btn
                :model-value="isSelected(internalItem)"
                color="primary"
                density="compact"
                :aria-label="nameOf(item)"
                @update:model-value="toggleSelect(internalItem)"
              />
            </td>
            <td>
              <div class="user-cell">
                <base-avatar :picture="item.PICTURE" size="36" />
                <div class="user-cell__text">
                  <button type="button" class="user-cell__name user-cell__open" @click="openDetail(item)">{{ nameOf(item) }}</button>
                  <span class="user-row-mobile__meta">
                    <span class="user-code">{{ item.USER_NAME }}</span>
                    <button type="button" class="role-chip role-chip--small" @click="userRoleDialog.openEdit(item)">
                      {{ roleNameOf(item) }}
                    </button>
                  </span>
                  <span class="user-row-mobile__meta">{{ placeOf(item) }}</span>
                </div>
              </div>
            </td>
            <td class="text-end user-row-mobile__action">
              <project-user-row-actions
                :item="item"
                :is-admin="loginStore.isAdmin"
                @edit="userRoleDialog.openEdit(item)"
                @history="openHistory(item)"
                @reset-device="onResetDeviceCode(item)"
                @delete="onDeleteItem(item)"
              />
            </td>
          </tr>
        </template>

        <template #item.FULL_NAME_LA="{ item }: any">
          <div class="user-cell">
            <base-avatar :picture="item.PICTURE" size="36" />
            <div class="user-cell__text">
              <button
                type="button"
                class="user-cell__name user-cell__open"
                :aria-label="$t('openUserDetails', { name: nameOf(item) })"
                @click="openDetail(item)"
              >
                {{ nameOf(item) }}
              </button>
              <span class="user-code">{{ item.USER_NAME }}</span>
            </div>
          </div>
        </template>

        <template #item.ROLE_NAME_LA="{ item }: any">
          <button
            type="button"
            class="role-chip"
            :aria-label="$t('editRoleOf', { name: nameOf(item) })"
            @click="userRoleDialog.openEdit(item)"
          >
            {{ roleNameOf(item) }}
          </button>
        </template>

        <template #item.POS_NAME="{ item }: any">
          <div class="two-line">
            <span>{{ posOf(item) || "—" }}</span>
            <span class="two-line__sub">{{ item.TEAM_NAME }}</span>
          </div>
        </template>

        <template #item.BR_NAME="{ item }: any">
          <div class="two-line">
            <span>{{ brOf(item) || "—" }}</span>
            <span class="two-line__sub">{{ secOf(item) }}</span>
          </div>
        </template>

        <template #item.LAST_LOGIN="{ item }: any">
          <span v-if="item.LAST_LOGIN" class="user-date">{{ item.LAST_LOGIN }}</span>
          <span v-else class="user-muted">{{ $t("neverLoggedIn") }}</span>
        </template>

        <template #item.DEVICE_CODE="{ item }: any">
          <span v-if="item.DEVICE_CODE" class="user-device" :title="item.OS_SYSTEM || ''">
            <Icon :name="osIcon(item.OS_SYSTEM)" class="user-device__icon" />
            <span class="user-code">{{ item.VERSION || "—" }}</span>
          </span>
          <span v-else class="user-muted">—</span>
        </template>

        <template #item.ACTION="{ item }: any">
          <project-user-row-actions
            :item="item"
            :is-admin="loginStore.isAdmin"
            @edit="userRoleDialog.openEdit(item)"
            @history="openHistory(item)"
            @reset-device="onResetDeviceCode(item)"
            @delete="onDeleteItem(item)"
          />
        </template>

        <template #no-data>
          <div class="users-empty">
            <Icon name="material-symbols:group-off-outline-rounded" size="2.5rem" class="users-empty__icon" />
            <template v-if="dataList.length == 0">
              <p class="users-empty__title">{{ $t("noUserYet") }}</p>
              <v-btn variant="outlined" rounded="lg" class="text-none mt-3 users-head__neutral" @click="userRoleDialog.openNew()">
                {{ $t("addUser") }}
              </v-btn>
            </template>
            <template v-else>
              <p class="users-empty__title">{{ $t("noUserFound") }}</p>
              <v-btn variant="outlined" rounded="lg" class="text-none mt-3 users-head__neutral" @click="clearFilters">
                {{ $t("clearFilter") }}
              </v-btn>
            </template>
          </div>
        </template>
      </v-data-table>
    </v-card>
    </div>
  </div>

  <project-user-role-dialog ref="userRoleDialog" @saved="onLoadUserRole" />
  <project-user-bulk-add-dialog ref="bulkAdd" :users="dataList" @saved="onLoadUserRole" />
  <project-user-bulk-role-dialog ref="bulkRole" @saved="onLoadUserRole" />
  <project-user-detail-sheet
    v-if="item"
    ref="detailSheet"
    :user="detailUser"
    :project-id="item.PRO_ID"
    :is-admin="loginStore.isAdmin"
    :can-revoke="canRevoke"
    @revoke-sessions="(n: number) => revokeDialog.show({ kind: 'user', userName: detailUser!.USER_NAME, name: nameOf(detailUser!) || detailUser!.USER_NAME, count: n })"
    @close="detailUser = null"
    @change-role="userRoleDialog.openEdit(detailUser)"
    @reset-device="onResetDeviceCode(detailUser!)"
    @remove="onDeleteItem(detailUser!)"
    @history="openHistory(detailUser!)"
  />
  <project-session-revoke-dialog v-if="item" ref="revokeDialog" :project-id="item.PRO_ID" @done="detailSheet?.reloadSessions()" />
  <project-employee-search-dialog
    v-model="employeeModal"
    :user-roles="dataList"
    @edit="(row) => userRoleDialog.openEdit(row)"
    @add="(employee) => userRoleDialog.openNew(employee)"
  />
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

definePageMeta({
  layout: "custom",
  middleware: ["auth", "menu"],
  menuPath: "/project",
});

const nuxtApp: any = useNuxtApp();
const route: any = useRoute();
const { t, locale } = useI18n();
const { smAndDown: mobile } = useDisplay();

const projectStore = useProjectStore();
const loginStore = useLoginStore();
const roleStore = useRoleStore();
const orgStore = useOrgStore();
const userStore = useUserStore();

const item = ref<ProjectListModel>();
const dataList = ref<UserRoleModel[]>([]);
const employeeModal = ref(false);
const userRoleDialog = ref();
const bulkAdd = ref();
const bulkRole = ref();
const detailSheet = ref();
const revokeDialog = ref();

const en = computed(() => locale.value == "en");
const systemName = computed(() =>
  en.value ? item.value?.PRO_NAME_EN || item.value?.PRO_NAME_LA : item.value?.PRO_NAME_LA
);
const backTo = computed(() => (item.value ? "/project/details/" + item.value.PRO_ID : "/project"));
// Project Center's own sessions are for ADMIN only (like its roles and menus)
const canRevoke = computed(
  () => loginStore.isAdmin || (loginStore.isDev && item.value?.PRO_ID != nuxtApp.$env.projectID)
);

// Text in the chosen language, falling back to Lao
const nameOf = (u: UserRoleModel) => (en.value ? u.FULL_NAME_EN || u.FULL_NAME_LA : u.FULL_NAME_LA);
const roleNameOf = (u: UserRoleModel) => (en.value ? u.ROLE_NAME_EN || u.ROLE_NAME_LA : u.ROLE_NAME_LA);
const posOf = (u: UserRoleModel) => (en.value ? u.POS_NAME_EN || u.POS_NAME : u.POS_NAME);
const secOf = (u: UserRoleModel) => (en.value ? u.SEC_NAME_EN || u.SEC_NAME : u.SEC_NAME);
const brOf = (u: UserRoleModel) => (en.value ? u.BR_NAME_EN || u.BR_NAME : u.BR_NAME);
const placeOf = (u: UserRoleModel) => [posOf(u), brOf(u)].filter(Boolean).join(" · ");
const osIcon = (os: string | null) =>
  /ios|iphone|ipad|apple/i.test(os ?? "")
    ? "ic:baseline-apple"
    : /android/i.test(os ?? "")
      ? "material-symbols:android"
      : "material-symbols:smartphone-outline";


// Search and filters
const txtSearch = ref("");
const page = ref(1);
const filterRole = ref<string | null>(null);
const filterBranch = ref<string | null>(null);
const filterSection = ref<string | null>(null);

const roleItems = computed(() =>
  roleStore.getRoleList.map((r) => ({
    value: String(r.ROLE_ID),
    title: en.value ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA,
  }))
);
// Filter values are the Lao names; the titles follow the chosen language
const options = (rows: { value: string | null | undefined; title: string | null | undefined }[]) => {
  const seen = new Map<string, string>();
  for (const r of rows) if (r.value && !seen.has(r.value)) seen.set(r.value, r.title || r.value);
  return [...seen].map(([value, title]) => ({ value, title })).sort((a, b) => a.title.localeCompare(b.title));
};
// Only places the users of this system work in
const branchItems = computed(() => options(dataList.value.map((u) => ({ value: u.BR_NAME, title: brOf(u) }))));
const sectionItems = computed(() =>
  options(
    dataList.value
      .filter((u) => !filterBranch.value || u.BR_NAME == filterBranch.value)
      .map((u) => ({ value: u.SEC_NAME, title: secOf(u) }))
  )
);
watch(filterBranch, () => {
  if (filterSection.value && !sectionItems.value.some((o) => o.value == filterSection.value)) {
    filterSection.value = null;
  }
});

// Login status chips; each shows how many users of the other filters it would leave
// ?status=never|noDevice|idle opens the list already filtered (links from the system details page)
const STATUSES: UserStatus[] = ["all", "never", "noDevice", "idle"];
const filterStatus = ref<UserStatus>(STATUSES.includes(route.query.status) ? route.query.status : "all");
watch(filterStatus, (v) => {
  if (route.query.status && route.query.status !== v) {
    const { status: _status, ...query } = route.query;
    navigateTo({ query }, { replace: true });
  }
});
const statusChips = computed(() => {
  const now = Date.now();
  const base = dataList.value.filter((u) => matchesFilters(u, "all"));
  return (
    [
      ["all", t("all")],
      ["never", t("statusNever")],
      ["noDevice", t("statusNoDevice")],
      ["idle", t("statusIdle", { n: IDLE_DAYS })],
    ] as [UserStatus, string][]
  ).map(([value, title]) => ({ value, title, n: base.filter((u) => matchesStatus(u, value, now)).length }));
});

const hasFilter = computed(
  () =>
    !!txtSearch.value ||
    filterRole.value != null ||
    filterBranch.value != null ||
    filterSection.value != null ||
    filterStatus.value != "all"
);
const matchesFilters = (u: UserRoleModel, status: UserStatus) => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  if (filterRole.value != null && String(u.ROLE_ID) != filterRole.value) return false;
  if (filterBranch.value != null && u.BR_NAME != filterBranch.value) return false;
  if (filterSection.value != null && u.SEC_NAME != filterSection.value) return false;
  if (!matchesStatus(u, status)) return false;
  if (!q) return true;
  return [u.USER_NAME, u.FULL_NAME_LA, u.FULL_NAME_EN].some((v) => (v ?? "").toLowerCase().includes(q));
};
const filteredList = computed(() => dataList.value.filter((u) => matchesFilters(u, filterStatus.value)));
watch([txtSearch, filterRole, filterBranch, filterSection, filterStatus], () => (page.value = 1));
// Came from the roles page with ?role=: drop it once the role filter changes, so a reload doesn't filter again
watch(filterRole, (v) => {
  if (route.query.role && String(route.query.role) !== v) {
    const { role: _role, ...query } = route.query;
    navigateTo({ query }, { replace: true });
  }
});
const clearFilters = () => {
  txtSearch.value = "";
  filterRole.value = null;
  filterBranch.value = null;
  filterSection.value = null;
  filterStatus.value = "all";
};

// ---- Selection: act on many users at once ----
const selected = ref<number[]>([]);
const selectedRows = computed(() => {
  const ids = new Set(selected.value);
  return dataList.value.filter((u) => ids.has(u.ID));
});
// Runs one call per person, stops at the first refusal, then reloads
const runEach = async (list: UserRoleModel[], call: (u: UserRoleModel) => Promise<ResponseModel>) => {
  nuxtApp.$openLoading();
  let done = 0;
  let stop = "";
  for (const u of list) {
    const result = await call(u);
    if (result.ERROR_CODE != "00") {
      stop = t("bulkStopped", { done, total: list.length, name: nameOf(u) || u.USER_NAME, error: result.ERROR_CODE + ": " + result.ERROR_DESC });
      break;
    }
    done++;
  }
  nuxtApp.$closeLoading();
  nuxtApp.$openAlert(stop ? "E" : "S", stop || t("bulkDone", { n: done }, done)).then(onLoadUserRole);
};
const onBulkRemove = () => {
  const list = selectedRows.value;
  nuxtApp
    .$openAlert("Q", t("bulkRemoveConfirm", { n: list.length }, list.length))
    .then(() => runEach(list, (u) => roleStore.acInsertUserRole({ id: u.ID, action: ACTION_CODE.DELETE })))
    .catch(() => {});
};
const onBulkReset = () => {
  const list = selectedRows.value.filter((u) => u.DEVICE_CODE);
  if (list.length == 0) return nuxtApp.$openAlert("W", t("bulkResetNone"));
  nuxtApp
    .$openAlert("Q", t("bulkResetConfirm", { n: list.length }, list.length))
    .then(() =>
      runEach(list, (u) =>
        userStore.acResetDeviceCode({ project_id: u.PRO_ID, user_name: u.USER_NAME, user: loginStore.loginUser?.USER_NAME })
      )
    )
    .catch(() => {});
};

// ---- CSV of the filtered list, headings in the chosen language ----
const onExport = () => {
  const head = [t("user"), t("employeeName"), t("role"), t("position"), t("team"), t("section"), t("branch"), t("lastLogin"), t("device"), t("appVersion")];
  const rows = filteredList.value.map((u) => [
    u.USER_NAME,
    nameOf(u),
    roleNameOf(u),
    posOf(u),
    u.TEAM_NAME,
    secOf(u),
    brOf(u),
    u.LAST_LOGIN,
    u.DEVICE_CODE ? u.OS_SYSTEM : "",
    u.DEVICE_CODE ? u.VERSION : "",
  ]);
  const url = URL.createObjectURL(new Blob([toCsv(head, rows)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${item.value?.PRO_ID ?? "system"}-users.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// ---- Detail sheet, kept in the URL as ?detail=USER_NAME ----
const detailUser = ref<UserRoleModel | null>(null);
const openDetail = (u: UserRoleModel) => (detailUser.value = u);
watch(detailUser, (u) => {
  const { detail: _d, ...query } = route.query;
  navigateTo({ query: u ? { ...query, detail: u.USER_NAME } : query }, { replace: true });
});

// Tabs kept in the URL: ?tab=log&user=
const tab = ref<string>(route.query.tab == "log" ? "log" : "users");
const logUser = ref<string | null>(route.query.user ? String(route.query.user).toUpperCase() : null);
watch([tab, logUser], ([t, u]) => {
  const { tab: _tab, user: _user, ...query } = route.query;
  navigateTo({ query: t == "log" ? { ...query, tab: "log", ...(u ? { user: u } : {}) } : query }, { replace: true });
});
const loadLog = async (q: { user_name: string; days: number }) => {
  await userStore.acGetActionLog({ project_id: item.value?.PRO_ID, ...q });
  return userStore.actionLogList;
};
const openHistory = (u: UserRoleModel) => {
  detailUser.value = null;
  logUser.value = String(u.USER_NAME).toUpperCase();
  tab.value = "log";
};

const headers = computed<any[]>(() =>
  mobile.value
    ? [
        { title: t("user"), key: "FULL_NAME_LA" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 48 },
      ]
    : [
        { title: t("user"), key: "FULL_NAME_LA", align: "start" },
        { title: t("role"), key: "ROLE_NAME_LA", align: "start" },
        { title: t("position"), key: "POS_NAME", align: "start" },
        { title: t("branch"), key: "BR_NAME", align: "start" },
        {
          title: t("lastLogin"),
          key: "LAST_LOGIN",
          align: "start",
          sortRaw: (a: UserRoleModel, b: UserRoleModel) => loginTime(a.LAST_LOGIN) - loginTime(b.LAST_LOGIN),
        },
        { title: t("device"), key: "DEVICE_CODE", align: "start", sortable: false },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 56 },
      ]
);

onMounted(async () => {
  nuxtApp.$openLoading();
  if (projectStore.getProjectList.length <= 0) {
    await projectStore.acGetProjectList({ status: "", type: "" });
  }
  item.value = projectStore.getProjectList.find((el) => el.PRO_ID == route.params.id);
  nuxtApp.$closeLoading();
  if (!item.value) {
    nuxtApp.$openAlert("E", nuxtApp.$t("noProjectInfo")).then(() => nuxtApp.$router.push("/project"));
    return;
  }
  // Opened from the roles page: show only that role's users
  if (route.query.role) filterRole.value = String(route.query.role);
  await Promise.all([onLoadUserRole(), roleStore.acGetRoleList({ project_id: item.value.PRO_ID })]);
  // For the employee search dialog
  orgStore.acGetOrganizationList({});
  orgStore.acGetPositionList({});
});

const onLoadUserRole = async () => {
  nuxtApp.$openLoading();
  await roleStore.acGetRoleDetailList({ project_id: item.value?.PRO_ID, role_id: "" });
  dataList.value = roleStore.getUserRoleList;
  selected.value = [];
  // The open sheet follows the reloaded row, or closes when the person is gone
  const want = detailUser.value?.USER_NAME ?? (route.query.detail ? String(route.query.detail).toUpperCase() : "");
  detailUser.value = want ? (dataList.value.find((u) => String(u.USER_NAME).toUpperCase() == String(want).toUpperCase()) ?? null) : null;
  nuxtApp.$closeLoading();
};

// Answers a save or delete, then reloads the users
const showResult = (result: ResponseModel) => {
  if (result.ERROR_CODE == "00") {
    nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(onLoadUserRole);
  } else {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
  }
};

const onDeleteItem = (u: UserRoleModel) => {
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      nuxtApp.$openLoading();
      const result = await roleStore.acInsertUserRole({ id: u.ID, action: ACTION_CODE.DELETE });
      nuxtApp.$closeLoading();
      showResult(result);
    })
    .catch(() => {});
};

const onResetDeviceCode = (u: UserRoleModel) => {
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("confirmReset"))
    .then(async () => {
      nuxtApp.$openLoading();
      const result = await userStore.acResetDeviceCode({
        project_id: u.PRO_ID,
        user_name: u.USER_NAME,
        user: loginStore.loginUser?.USER_NAME,
      });
      nuxtApp.$closeLoading();
      showResult(result);
    })
    .catch(() => {});
};
</script>

<style scoped>
.users-page__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  color: var(--color-text-subtle);
  text-decoration: none;
}
.users-page__back:hover {
  color: var(--color-primary);
}
.users-page__back:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 2px;
}

.users-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}
.users-head__icon {
  display: grid;
  place-items: center;
  flex: 0 0 48px;
  height: 48px;
  border-radius: 10px;
  background: rgb(var(--v-theme-primary), 0.1);
  color: var(--color-primary);
}
.users-head__text {
  min-width: 0;
}
.users-head__title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 12px;
}
.users-head__title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.users-head__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  padding: 1px 7px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface);
  color: var(--color-text-strong);
}
.users-head__sub {
  color: var(--color-text-subtle);
}
.users-head__actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
  flex-shrink: 0;
}
.users-head__neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.users-head__btn-icon {
  color: inherit;
}

.users-tabs {
  margin-bottom: 16px;
  border-bottom: 1px solid var(--color-line);
}
.users-tabs__count {
  margin-left: 8px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface-page);
  font-size: var(--font-size-small);
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
}

.users-table {
  border: 1px solid var(--color-line);
  overflow: hidden;
}
.users-table__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.users-table__search {
  flex: 1 1 280px;
  max-width: 360px;
}
.users-table__search-icon {
  color: var(--color-text-subtle);
}
.users-table__filter {
  flex: 0 1 190px;
  min-width: 150px;
}
.users-table__status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  width: 100%;
}
.users-table__export {
  margin-left: auto;
}
.users-chips :deep(.v-slide-group__content) {
  gap: 6px;
}
.users-chip {
  margin: 0 !important;
  border-color: var(--color-line-strong) !important;
  border-radius: 8px !important;
  color: var(--color-text-strong) !important;
}
.users-chip--on {
  border-color: var(--color-primary) !important;
  background: color-mix(in srgb, var(--color-primary) 8%, transparent) !important;
  color: var(--color-primary-dark) !important;
  font-weight: 600;
}
.users-chip__n {
  margin-left: 6px;
  font-variant-numeric: tabular-nums;
  opacity: 0.75;
}

/* While people are selected, this bar takes the toolbar's place */
.users-bulk {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-height: 73px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-line);
  background: color-mix(in srgb, var(--color-primary) 6%, var(--color-surface));
}
.users-bulk__count {
  margin-right: 8px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.users-bulk__danger {
  border-color: rgb(var(--v-theme-error), 0.5);
  color: rgb(var(--v-theme-error));
}
.users-bulk__clear {
  margin-left: auto;
}
.user-cell__open {
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
}
.user-cell__open:hover {
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}
.user-cell__open:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 4px;
}
.user-row-mobile__check {
  width: 40px;
  padding-right: 0 !important;
}

/* Quiet table: overrides the global .v-table styles in vuetify.css */
.users-table__grid {
  color: var(--color-text-strong) !important;
  font-size: var(--font-size-root) !important;
}
.users-table__grid :deep(thead) {
  background-color: transparent !important;
}
.users-table__grid :deep(thead th) {
  background-color: var(--color-surface-page) !important;
  color: var(--color-text-subtle) !important;
  font-size: var(--font-size-small);
  font-weight: 600 !important;
  border-bottom: 1px solid var(--color-line) !important;
  white-space: nowrap;
  word-break: normal;
}
.users-table__grid :deep(tbody tr) {
  background-color: transparent !important;
}
.users-table__grid :deep(tbody tr:hover) {
  background-color: var(--color-surface-page) !important;
}
.users-table__grid :deep(tbody td) {
  border-bottom: 1px solid var(--color-line) !important;
  height: 64px !important;
}
.users-table__grid :deep(.v-data-table-footer) {
  border-top: 0;
  background-color: transparent;
  color: var(--color-text-subtle);
  font-size: var(--font-size-small);
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.user-cell__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.user-cell__name {
  font-weight: 600;
  color: var(--color-text-strong);
}
.user-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
  white-space: nowrap;
}

.role-chip {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--color-line-strong);
  border-radius: 8px;
  background: var(--color-surface);
  color: var(--color-text-strong);
  white-space: nowrap;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.role-chip:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.role-chip:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
.role-chip--small {
  height: 24px;
  padding: 0 8px;
  font-size: var(--font-size-small);
}

.two-line {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.two-line__sub {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.user-date {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.user-muted {
  color: var(--color-text-subtle);
}
.user-device {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.user-device__icon {
  color: var(--color-text-subtle);
}

.user-row-mobile td {
  padding-top: 10px !important;
  padding-bottom: 10px !important;
}
.user-row-mobile__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  margin-top: 2px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.user-row-mobile__meta .user-code {
  font-size: var(--font-size-small);
}
.user-row-mobile__action {
  width: 48px;
}

.users-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
}
.users-empty__icon {
  color: var(--color-line-strong);
  margin-bottom: 8px;
}
.users-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}

@media (max-width: 599px) {
  .users-head {
    flex-wrap: wrap;
  }
  .users-head__title {
    font-size: 20px;
  }
  .users-head__actions {
    width: 100%;
    margin-left: 0;
  }
  .users-head__actions > * {
    flex: 1;
  }
  .users-table__toolbar {
    padding: 12px;
  }
  .users-table__search {
    flex: 1 1 100%;
    max-width: none;
  }
  .users-table__filter {
    flex: 1 1 calc(50% - 6px);
    min-width: 0;
  }
  .users-table__export {
    margin-left: 0;
  }
  .users-bulk {
    padding: 12px;
  }
  .users-bulk__count {
    flex: 1 1 100%;
  }
  .users-bulk__clear {
    margin-left: 0;
  }
}
</style>
