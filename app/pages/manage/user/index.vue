<template>
  <div class="pc-page">
    <!-- Login accounts: same layout and classes as the passcode page -->
    <header class="pc-head">
      <span class="pc-head__icon">
        <Icon name="material-symbols:manage-accounts-outline-rounded" size="1.6rem" />
      </span>
      <div class="pc-head__text">
        <h1 class="pc-head__title">{{ $t("systemUsers") }}</h1>
        <p class="pc-head__sub">
          {{ hasFilter ? $t("userCountOf", { n: filteredList.length, total: dataList.length }, dataList.length) : $t("userCount", { n: dataList.length }, dataList.length) }}
          <template v-if="lockedCount"> · <span class="pc-head__locked">{{ $t("passcodeLockedCount", { n: lockedCount }) }}</span></template>
          <template v-if="offCount"> · {{ $t("offCount", { n: offCount }) }}</template>
        </p>
      </div>
    </header>

    <v-tabs v-model="tab" color="primary" density="comfortable" class="pc-tabs">
      <v-tab value="list" class="text-none">
        {{ $t("usersColumn") }}
        <span class="pc-tabs__count">{{ dataList.length }}</span>
      </v-tab>
      <v-tab value="log" class="text-none">{{ $t("history") }}</v-tab>
    </v-tabs>

    <div role="tabpanel" :aria-label="tab == 'log' ? $t('history') : $t('usersColumn')">
    <base-action-log v-if="tab == 'log'" v-model:user="logUser" :people="dataList" :loader="loadLog" />
    <v-card v-else class="pc-table" rounded="lg" elevation="0">
      <div class="pc-table__toolbar">
        <v-text-field
          v-model="txtSearch"
          class="pc-table__search"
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
            <Icon name="material-symbols:search-rounded" size="1.25rem" class="pc-table__search-icon" />
          </template>
        </v-text-field>
        <v-select v-model="filterState" class="pc-table__filter" :items="stateItems" :label="$t('status')" variant="outlined" density="compact" rounded="lg" color="primary" hide-details clearable />
        <v-select v-model="filterBranch" class="pc-table__filter" :items="branchItems" :label="$t('branch')" variant="outlined" density="compact" rounded="lg" color="primary" hide-details clearable />
        <v-select v-model="filterSection" class="pc-table__filter" :items="sectionItems" :label="$t('section')" variant="outlined" density="compact" rounded="lg" color="primary" hide-details clearable />
        <v-btn v-if="hasFilter" variant="text" color="primary" rounded="lg" class="text-none" @click="clearFilters">
          {{ $t("clearFilter") }}
        </v-btn>
      </div>

      <v-data-table
        v-model:page="page"
        class="pc-table__grid"
        :headers="headers"
        :items="filteredList"
        :items-per-page="12"
        :items-per-page-options="[12, 24, 48]"
        :items-per-page-text="$t('itemShowing')"
        :hide-default-header="mobile"
        item-value="USER_NAME"
        density="comfortable"
      >
        <template v-if="mobile" #item="{ item }: any">
          <tr class="pc-row-mobile">
            <td>
              <div class="pc-cell">
                <base-avatar :picture="item.PICTURE" size="36" />
                <div class="pc-cell__text">
                  <span class="pc-cell__name">{{ nameOf(item) }}</span>
                  <span class="pc-row-mobile__meta">
                    <span class="pc-code">{{ item.USER_NAME }}</span>
                    <span :class="['pc-status', { 'pc-status--off': !isActive(item) }]">{{ isActive(item) ? $t("statusOn") : $t("statusOff") }}</span>
                  </span>
                  <span class="pc-row-mobile__meta">{{ placeOf(item) }}</span>
                  <span class="pc-row-mobile__meta">
                    <span :class="{ 'pc-tries--full': full(item) }">{{ $t("wrongTries") }} {{ triesOf(item) }}</span>
                    <span v-if="locked(item)" class="pc-locked"><Icon name="material-symbols:lock" size="0.9rem" /> {{ $t("lockedState") }}</span>
                  </span>
                  <v-btn v-if="locked(item)" variant="outlined" size="small" rounded="lg" class="text-none pc-unlock mt-2 align-self-start" @click="onUnlock(item)">
                    <Icon name="material-symbols:lock-open-right-outline-rounded" size="1rem" class="mr-1" />
                    {{ $t("unlock") }}
                  </v-btn>
                </div>
              </div>
            </td>
            <td class="text-end pc-row-mobile__action">
              <user-row-actions :item="item" :is-admin="loginStore.isAdmin" @change="dialog.openChange(item)" @reset="dialog.openReset(item)" @reset-default="onResetDefault(item)" @history="openHistory(item)" @lock="onLock(item)" @toggle="onToggle(item)" @reset-devices="onResetDevices(item)" />
            </td>
          </tr>
        </template>

        <template #item.FULL_NAME_LA="{ item }: any">
          <div class="pc-cell">
            <base-avatar :picture="item.PICTURE" size="36" />
            <div class="pc-cell__text">
              <span class="pc-cell__name">{{ nameOf(item) }}</span>
              <span class="pc-code">{{ item.USER_NAME }}</span>
            </div>
          </div>
        </template>

        <template #item.BR_NAME="{ item }: any">
          <div class="pc-two-line">
            <span>{{ brOf(item) || "—" }}</span>
            <span class="pc-two-line__sub">{{ secOf(item) }}</span>
          </div>
        </template>

        <template #item.ATTEMPTS_USED="{ item }: any">
          <div class="pc-two-line">
            <span :class="['pc-tries', { 'pc-tries--full': full(item) }]">{{ triesOf(item) }}</span>
            <span class="pc-two-line__sub">{{ $t("lockResetCounts", { locks: item.LOCKED_COUNT ?? 0, resets: item.RESETED_COUNT ?? 0 }) }}</span>
          </div>
        </template>

        <template #item.LOCK_AT="{ item }: any">
          <span v-if="locked(item)" class="pc-locked">
            <Icon name="material-symbols:lock" size="1rem" />
            <span class="pc-date">{{ item.LOCK_AT || $t("lockedState") }}</span>
          </span>
          <span v-else-if="item.LOCK_AT" class="pc-date pc-muted">{{ item.LOCK_AT }}</span>
          <span v-else class="pc-muted">—</span>
        </template>

        <template #item.USER_STATUS="{ item }: any">
          <span :class="['pc-status', { 'pc-status--off': !isActive(item) }]">{{ isActive(item) ? $t("statusOn") : $t("statusOff") }}</span>
        </template>

        <template #item.ACTION="{ item }: any">
          <div class="pc-actions">
            <v-btn v-if="locked(item)" variant="outlined" size="small" rounded="lg" class="text-none pc-unlock" @click="onUnlock(item)">
              <Icon name="material-symbols:lock-open-right-outline-rounded" size="1rem" class="mr-1" />
              {{ $t("unlock") }}
            </v-btn>
            <user-row-actions :item="item" :is-admin="loginStore.isAdmin" @change="dialog.openChange(item)" @reset="dialog.openReset(item)" @reset-default="onResetDefault(item)" @history="openHistory(item)" @lock="onLock(item)" @toggle="onToggle(item)" @reset-devices="onResetDevices(item)" />
          </div>
        </template>

        <template #no-data>
          <div class="pc-empty">
            <Icon name="material-symbols:group-off-outline-rounded" size="2.5rem" class="pc-empty__icon" />
            <template v-if="dataList.length == 0">
              <p class="pc-empty__title">{{ $t("noUserYet") }}</p>
            </template>
            <template v-else>
              <p class="pc-empty__title">{{ $t("noUserFound") }}</p>
              <v-btn variant="outlined" rounded="lg" class="text-none mt-3 pc-neutral" @click="clearFilters">{{ $t("clearFilter") }}</v-btn>
            </template>
          </div>
        </template>
      </v-data-table>
    </v-card>
    </div>
  </div>

  <user-password-dialog ref="dialog" @saved="onLoad" />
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

const userStore = useUserStore();
const loginStore = useLoginStore();

const dataList = ref<UserLoginModel[]>([]);
const dialog = ref();
const adminOrDev = computed(() => loginStore.isAdmin || loginStore.isDev);

const en = computed(() => locale.value == "en");
const nameOf = (u: UserLoginModel) => (en.value ? u.FULL_NAME_EN || u.FULL_NAME_LA : u.FULL_NAME_LA) || u.USER_NAME;
const brOf = (u: UserLoginModel) => (en.value ? u.BR_NAME_EN || u.BR_NAME : u.BR_NAME);
const secOf = (u: UserLoginModel) => (en.value ? u.SEC_NAME_EN || u.SEC_NAME : u.SEC_NAME);
const placeOf = (u: UserLoginModel) => [brOf(u), secOf(u)].filter(Boolean).join(" · ");
const locked = (u: UserLoginModel) => u.IS_LOCK == 1;
const isActive = (u: UserLoginModel) => u.USER_STATUS == 1;
const triesOf = (u: UserLoginModel) => `${u.ATTEMPTS_USED ?? 0}/${u.MAX_ATTEMPTS ?? "—"}`;
const full = (u: UserLoginModel) => !!u.MAX_ATTEMPTS && (u.ATTEMPTS_USED ?? 0) >= u.MAX_ATTEMPTS;

const lockedCount = computed(() => dataList.value.filter(locked).length);
const offCount = computed(() => dataList.value.filter((u) => !isActive(u)).length);

// Tabs kept in the URL: ?tab=log&user=
const tab = ref<string>(route.query.tab == "log" ? "log" : "list");
const logUser = ref<string | null>(route.query.user ? String(route.query.user).toUpperCase() : null);
watch([tab, logUser], ([tb, u]) => {
  const { tab: _tab, user: _user, ...query } = route.query;
  navigateTo({ query: tb == "log" ? { ...query, tab: "log", ...(u ? { user: u } : {}) } : query }, { replace: true });
});
const openHistory = (u: UserLoginModel) => {
  logUser.value = String(u.USER_NAME).toUpperCase();
  tab.value = "log";
};
// The server keeps people other than ADMIN / DEV to their own branch
const loadLog = (q: { user_name: string; days: number }) =>
  userStore.acGetAccountLog({ ...q, branch_code: adminOrDev.value ? "" : loginStore.loginUser?.BR_CODE });

// Search and filters
const txtSearch = ref("");
const page = ref(1);
const filterState = ref<string | null>(null);
const filterBranch = ref<string | null>(null);
const filterSection = ref<string | null>(null);

const options = (rows: { value: string | null | undefined; title: string | null | undefined }[]) => {
  const seen = new Map<string, string>();
  for (const r of rows) if (r.value && !seen.has(r.value)) seen.set(r.value, r.title || r.value);
  return [...seen].map(([value, title]) => ({ value, title })).sort((a, b) => a.title.localeCompare(b.title));
};
const stateItems = computed(() => [
  { value: "locked", title: t("lockedState") },
  { value: "on", title: t("statusOn") },
  { value: "off", title: t("statusOff") },
]);
const branchItems = computed(() => options(dataList.value.map((u) => ({ value: u.BR_NAME, title: brOf(u) }))));
const sectionItems = computed(() =>
  options(
    dataList.value
      .filter((u) => !filterBranch.value || u.BR_NAME == filterBranch.value)
      .map((u) => ({ value: u.SEC_NAME, title: secOf(u) }))
  )
);
watch(filterBranch, () => {
  if (filterSection.value && !sectionItems.value.some((o) => o.value == filterSection.value)) filterSection.value = null;
});
const hasFilter = computed(
  () => !!txtSearch.value || filterState.value != null || filterBranch.value != null || filterSection.value != null
);
const filteredList = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  return dataList.value.filter((u) => {
    if (filterState.value == "locked" && !locked(u)) return false;
    if (filterState.value == "on" && !isActive(u)) return false;
    if (filterState.value == "off" && isActive(u)) return false;
    if (filterBranch.value != null && u.BR_NAME != filterBranch.value) return false;
    if (filterSection.value != null && u.SEC_NAME != filterSection.value) return false;
    if (!q) return true;
    return [u.USER_NAME, u.FULL_NAME_LA, u.FULL_NAME_EN].some((v) => (v ?? "").toLowerCase().includes(q));
  });
});
watch([txtSearch, filterState, filterBranch, filterSection], () => (page.value = 1));
const clearFilters = () => {
  txtSearch.value = "";
  filterState.value = filterBranch.value = filterSection.value = null;
};

const headers = computed<any[]>(() =>
  mobile.value
    ? [
        { title: t("user"), key: "FULL_NAME_LA" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 48 },
      ]
    : [
        { title: t("user"), key: "FULL_NAME_LA", align: "start" },
        { title: t("branch"), key: "BR_NAME", align: "start" },
        { title: t("wrongTries"), key: "ATTEMPTS_USED", align: "start" },
        { title: t("lastLocked"), key: "LOCK_AT", align: "start", sortable: false },
        { title: t("status"), key: "USER_STATUS", align: "start" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 150 },
      ]
);

onMounted(onLoad);

async function onLoad() {
  nuxtApp.$openLoading();
  await userStore.acGetUserLoginList({
    user_name: "",
    pos_id: "",
    team_id: "",
    section_id: "",
    branch_code: adminOrDev.value ? "" : loginStore.loginUser?.BR_CODE,
    status: "",
  });
  dataList.value = userStore.getUserLoginList;
  nuxtApp.$closeLoading();
}

// Asks first, runs the change, then answers and reloads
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

const by = () => loginStore.loginUser?.USER_NAME;
// UNLOCK_USER_LOGIN flips the lock: unlocks a locked user and locks an open one
const flipLock = (u: UserLoginModel) => userStore.acUnlockUserLogin({ user_name: u.USER_NAME, action_by: by() });
const onUnlock = (u: UserLoginModel) => confirmThen(t("confirmUnlockUser", { name: nameOf(u) }), () => flipLock(u));
const onLock = (u: UserLoginModel) => confirmThen(t("confirmLockUser", { name: nameOf(u) }), () => flipLock(u));
const onToggle = (u: UserLoginModel) =>
  confirmThen(isActive(u) ? t("confirmTurnOffUser", { name: nameOf(u) }) : t("confirmTurnOnUser", { name: nameOf(u) }), () =>
    userStore.acInsertUpdateUserLoginList({
      user_name: u.USER_NAME,
      attempts: u.MAX_ATTEMPTS,
      status: isActive(u) ? 0 : 1,
      action: ACTION_CODE.UPDATE,
    })
  );
const onResetDefault = (u: UserLoginModel) =>
  confirmThen(t("confirmResetDefaultPassword", { name: nameOf(u), password: DEFAULT_PASSWORD }), () =>
    userStore.acResetPasswordUserLogin({
      project_id: nuxtApp.$env.projectID,
      user_name: u.USER_NAME,
      new_password: DEFAULT_PASSWORD,
      confirm_password: DEFAULT_PASSWORD,
      action_by: by(),
    })
  );
const onResetDevices = (u: UserLoginModel) =>
  confirmThen(t("confirmResetAllDevices", { name: nameOf(u) }), () =>
    userStore.acResetDeviceCode({ project_id: "", user_name: u.USER_NAME, user: by() })
  );
</script>

<style scoped>
.pc-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}
.pc-head__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  flex: none;
  border-radius: 10px;
  background: var(--color-surface-page);
  border: 1px solid var(--color-line);
  color: var(--color-primary);
}
.pc-head__text {
  min-width: 0;
}
.pc-head__title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.pc-head__sub {
  color: var(--color-text-subtle);
  font-variant-numeric: tabular-nums;
}
.pc-head__locked {
  color: rgb(var(--v-theme-error));
  font-weight: 600;
}
.pc-head__actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
.pc-head__btn-icon {
  color: inherit;
}
.pc-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}

.pc-tabs {
  margin-bottom: 16px;
  border-bottom: 1px solid var(--color-line);
}
.pc-tabs__count {
  margin-left: 8px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface-page);
  font-size: var(--font-size-small);
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
}

.pc-table {
  border: 1px solid var(--color-line);
  overflow: hidden;
}
.pc-table__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.pc-table__search {
  flex: 1 1 220px;
  max-width: 280px;
}
.pc-table__search-icon {
  color: var(--color-text-subtle);
}
.pc-table__filter {
  flex: 0 1 150px;
  min-width: 120px;
}

/* Quiet table: overrides the global .v-table styles in vuetify.css */
.pc-table__grid {
  color: var(--color-text-strong) !important;
  font-size: var(--font-size-root) !important;
}
.pc-table__grid :deep(thead) {
  background-color: transparent !important;
}
.pc-table__grid :deep(thead th) {
  background-color: var(--color-surface-page) !important;
  color: var(--color-text-subtle) !important;
  font-size: var(--font-size-small);
  font-weight: 600 !important;
  border-bottom: 1px solid var(--color-line) !important;
  white-space: nowrap;
}
.pc-table__grid :deep(tbody tr) {
  background-color: transparent !important;
}
.pc-table__grid :deep(tbody tr:hover) {
  background-color: var(--color-surface-page) !important;
}
.pc-table__grid :deep(tbody td) {
  border-bottom: 1px solid var(--color-line) !important;
  height: 64px !important;
}
.pc-table__grid :deep(.v-data-table-footer) {
  border-top: 0;
  background-color: transparent;
  color: var(--color-text-subtle);
  font-size: var(--font-size-small);
}

.pc-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.pc-cell__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.pc-cell__name {
  font-weight: 600;
}
.pc-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
  white-space: nowrap;
}
.pc-type {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface-page);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  white-space: nowrap;
}
.pc-two-line {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.pc-two-line__sub {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.pc-tries {
  font-variant-numeric: tabular-nums;
}
.pc-tries--full {
  color: rgb(var(--v-theme-error));
  font-weight: 600;
}
.pc-locked {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: rgb(var(--v-theme-error));
  font-weight: 600;
}
.pc-date {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.pc-muted {
  color: var(--color-text-subtle);
  font-weight: 400;
}
.pc-status {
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
.pc-status--off {
  background: var(--color-surface-page);
  border: 1px solid var(--color-line);
  color: var(--color-text-subtle);
  font-weight: 400;
}
.pc-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
}
.pc-unlock {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}

.pc-row-mobile td {
  padding-top: 10px !important;
  padding-bottom: 10px !important;
}
.pc-row-mobile__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  margin-top: 4px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.pc-row-mobile__action {
  width: 48px;
  vertical-align: top;
  padding-top: 10px !important;
}

.pc-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
}
.pc-empty__icon {
  color: var(--color-line-strong);
  margin-bottom: 8px;
}
.pc-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}

@media (max-width: 599px) {
  .pc-head {
    flex-wrap: wrap;
  }
  .pc-head__title {
    font-size: 20px;
  }
  .pc-head__actions {
    width: 100%;
    margin-left: 0;
  }
  .pc-head__actions > * {
    flex: 1;
  }
  .pc-table__toolbar {
    padding: 12px;
  }
  .pc-table__search {
    flex: 1 1 100%;
    max-width: none;
  }
  .pc-table__filter {
    flex: 1 1 calc(50% - 6px);
    min-width: 0;
  }
}
</style>
