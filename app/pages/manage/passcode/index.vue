<template>
  <div class="pc-page">
    <header class="pc-head">
      <span class="pc-head__icon">
        <Icon name="material-symbols:password-rounded" size="1.6rem" />
      </span>
      <div class="pc-head__text">
        <h1 class="pc-head__title">{{ $t("passcodeTitle") }}</h1>
        <p class="pc-head__sub">
          {{ hasFilter ? $t("passcodeCountOf", { n: filteredList.length, total: dataList.length }, dataList.length) : $t("passcodeCount", { n: dataList.length }, dataList.length) }}
          <template v-if="lockedCount"> · <span class="pc-head__locked">{{ $t("passcodeLockedCount", { n: lockedCount }) }}</span></template>
          <template v-if="offCount"> · {{ $t("offCount", { n: offCount }) }}</template>
        </p>
      </div>
      <div class="pc-head__actions">
        <v-btn color="primary" variant="flat" rounded="lg" height="40" class="text-none" @click="dialog.openAdd()">
          <Icon name="material-symbols:add-rounded" size="1.2rem" class="pc-head__btn-icon mr-1" />
          {{ $t("addPasscode") }}
        </v-btn>
      </div>
    </header>

    <v-tabs v-model="tab" color="primary" density="comfortable" class="pc-tabs">
      <v-tab value="list" class="text-none">
        {{ $t("passcodeTitle") }}
        <span class="pc-tabs__count">{{ dataList.length }}</span>
      </v-tab>
      <v-tab value="log" class="text-none">{{ $t("history") }}</v-tab>
    </v-tabs>

    <div role="tabpanel" :aria-label="tab == 'log' ? $t('history') : $t('passcodeTitle')">
    <base-action-log v-if="tab == 'log'" v-model:user="logUser" :people="people" :loader="loadLog" passcode-type />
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
        <v-select v-model="filterType" class="pc-table__filter" :items="typeItems" :label="$t('type')" variant="outlined" density="compact" rounded="lg" color="primary" hide-details clearable />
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
        item-value="ID"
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
                    <span class="pc-type">{{ item.PUREPOSE }}</span>
                    <span :class="['pc-status', { 'pc-status--off': !isActive(item) }]">{{ isActive(item) ? $t("statusOn") : $t("statusOff") }}</span>
                  </span>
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
              <passcode-row-actions :item="item" :can-delete="canDelete" @reset="dialog.openReset(item)" @change="dialog.openChange(item)" @history="openHistory(item)" @lock="onLock(item)" @toggle="onToggle(item)" @delete="onDelete(item)" />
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

        <template #item.PUREPOSE="{ item }: any">
          <span class="pc-type">{{ item.PUREPOSE }}</span>
        </template>

        <template #item.BR_NAME="{ item }: any">
          <div class="pc-two-line">
            <span>{{ brOf(item) || "—" }}</span>
            <span class="pc-two-line__sub">{{ secOf(item) }}</span>
          </div>
        </template>

        <template #item.ATTEMPTS_USED="{ item }: any">
          <span :class="['pc-tries', { 'pc-tries--full': full(item) }]">{{ triesOf(item) }}</span>
        </template>

        <template #item.LOCKED_AT="{ item }: any">
          <span v-if="locked(item)" class="pc-locked">
            <Icon name="material-symbols:lock" size="1rem" />
            <span class="pc-date">{{ item.LOCKED_AT || $t("lockedState") }}</span>
          </span>
          <span v-else-if="item.LOCKED_AT" class="pc-date pc-muted">{{ item.LOCKED_AT }}</span>
          <span v-else class="pc-muted">—</span>
        </template>

        <template #item.PASSCODE_STATUS="{ item }: any">
          <span :class="['pc-status', { 'pc-status--off': !isActive(item) }]">{{ isActive(item) ? $t("statusOn") : $t("statusOff") }}</span>
        </template>

        <template #item.ACTION="{ item }: any">
          <div class="pc-actions">
            <v-btn v-if="locked(item)" variant="outlined" size="small" rounded="lg" class="text-none pc-unlock" @click="onUnlock(item)">
              <Icon name="material-symbols:lock-open-right-outline-rounded" size="1rem" class="mr-1" />
              {{ $t("unlock") }}
            </v-btn>
            <passcode-row-actions :item="item" :can-delete="canDelete" @reset="dialog.openReset(item)" @change="dialog.openChange(item)" @history="openHistory(item)" @lock="onLock(item)" @toggle="onToggle(item)" @delete="onDelete(item)" />
          </div>
        </template>

        <template #no-data>
          <div class="pc-empty">
            <Icon name="material-symbols:password-rounded" size="2.5rem" class="pc-empty__icon" />
            <template v-if="dataList.length == 0">
              <p class="pc-empty__title">{{ $t("noPasscodeYet") }}</p>
              <v-btn variant="outlined" rounded="lg" class="text-none mt-3 pc-neutral" @click="dialog.openAdd()">{{ $t("addPasscode") }}</v-btn>
            </template>
            <template v-else>
              <p class="pc-empty__title">{{ $t("noPasscodeFound") }}</p>
              <v-btn variant="outlined" rounded="lg" class="text-none mt-3 pc-neutral" @click="clearFilters">{{ $t("clearFilter") }}</v-btn>
            </template>
          </div>
        </template>
      </v-data-table>
    </v-card>
    </div>
  </div>

  <passcode-form-dialog ref="dialog" :existing="dataList" @saved="onLoad" />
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

const passcodeStore = usePasscodeStore();
const loginStore = useLoginStore();
const employeeStore = useEmployeeStore();

const dataList = ref<PasscodeInfoModel[]>([]);
const dialog = ref();
const canDelete = computed(() => loginStore.isAdmin || loginStore.isDev);

const en = computed(() => locale.value == "en");
const nameOf = (p: PasscodeInfoModel) => (en.value ? p.FULL_NAME_EN || p.FULL_NAME_LA : p.FULL_NAME_LA) || p.USER_NAME;
const brOf = (p: PasscodeInfoModel) => (en.value ? p.BR_NAME_EN || p.BR_NAME : p.BR_NAME);
const secOf = (p: PasscodeInfoModel) => (en.value ? p.SEC_NAME_EN || p.SEC_NAME : p.SEC_NAME);
const locked = (p: PasscodeInfoModel) => p.IS_LOCKED == 1;
const isActive = (p: PasscodeInfoModel) => p.PASSCODE_STATUS == "A";
const triesOf = (p: PasscodeInfoModel) => `${p.ATTEMPTS_USED ?? 0}/${p.MAX_ATTEMPTS ?? "—"}`;
const full = (p: PasscodeInfoModel) => !!p.MAX_ATTEMPTS && (p.ATTEMPTS_USED ?? 0) >= p.MAX_ATTEMPTS;

const lockedCount = computed(() => dataList.value.filter(locked).length);
const offCount = computed(() => dataList.value.filter((p) => !isActive(p)).length);

// Search and filters
const txtSearch = ref("");
const page = ref(1);
const filterType = ref<string | null>(null);
const filterState = ref<string | null>(null);
const filterBranch = ref<string | null>(null);
const filterSection = ref<string | null>(null);

const options = (rows: { value: string | null | undefined; title: string | null | undefined }[]) => {
  const seen = new Map<string, string>();
  for (const r of rows) if (r.value && !seen.has(r.value)) seen.set(r.value, r.title || r.value);
  return [...seen].map(([value, title]) => ({ value, title })).sort((a, b) => a.title.localeCompare(b.title));
};
const typeItems = computed(() => options(dataList.value.map((p) => ({ value: p.PUREPOSE, title: p.PUREPOSE }))));
const stateItems = computed(() => [
  { value: "locked", title: t("lockedState") },
  { value: "on", title: t("statusOn") },
  { value: "off", title: t("statusOff") },
]);
const branchItems = computed(() => options(dataList.value.map((p) => ({ value: p.BR_NAME, title: brOf(p) }))));
const sectionItems = computed(() =>
  options(
    dataList.value
      .filter((p) => !filterBranch.value || p.BR_NAME == filterBranch.value)
      .map((p) => ({ value: p.SEC_NAME, title: secOf(p) }))
  )
);
watch(filterBranch, () => {
  if (filterSection.value && !sectionItems.value.some((o) => o.value == filterSection.value)) filterSection.value = null;
});

const hasFilter = computed(
  () =>
    !!txtSearch.value ||
    filterType.value != null ||
    filterState.value != null ||
    filterBranch.value != null ||
    filterSection.value != null
);
const filteredList = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  return dataList.value.filter((p) => {
    if (filterType.value != null && p.PUREPOSE != filterType.value) return false;
    if (filterState.value == "locked" && !locked(p)) return false;
    if (filterState.value == "on" && !isActive(p)) return false;
    if (filterState.value == "off" && isActive(p)) return false;
    if (filterBranch.value != null && p.BR_NAME != filterBranch.value) return false;
    if (filterSection.value != null && p.SEC_NAME != filterSection.value) return false;
    if (!q) return true;
    return [p.USER_NAME, p.FULL_NAME_LA, p.FULL_NAME_EN].some((v) => (v ?? "").toLowerCase().includes(q));
  });
});
watch([txtSearch, filterType, filterState, filterBranch, filterSection], () => (page.value = 1));
const clearFilters = () => {
  txtSearch.value = "";
  filterType.value = filterState.value = filterBranch.value = filterSection.value = null;
};

// Tabs kept in the URL: ?tab=log&user=
const tab = ref<string>(route.query.tab == "log" ? "log" : "list");
const logUser = ref<string | null>(route.query.user ? String(route.query.user).toUpperCase() : null);
watch([tab, logUser], ([t, u]) => {
  const { tab: _tab, user: _user, ...query } = route.query;
  navigateTo({ query: t == "log" ? { ...query, tab: "log", ...(u ? { user: u } : {}) } : query }, { replace: true });
});
const openHistory = (p: PasscodeInfoModel) => {
  logUser.value = String(p.USER_NAME).toUpperCase();
  tab.value = "log";
};
// One entry per person, for names and the user filter of the log
const people = computed(() => {
  const seen = new Map<string, PasscodeInfoModel>();
  for (const p of dataList.value) if (!seen.has(String(p.USER_NAME).toUpperCase())) seen.set(String(p.USER_NAME).toUpperCase(), p);
  return [...seen.values()];
});
// The server keeps people other than ADMIN / DEV to their own branch
const loadLog = (q: { user_name: string; days: number }) =>
  passcodeStore.acGetPasscodeLog({ ...q, branch_code: canDelete.value ? "" : loginStore.loginUser?.BR_CODE });

const headers = computed<any[]>(() =>
  mobile.value
    ? [
        { title: t("employee"), key: "FULL_NAME_LA" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 48 },
      ]
    : [
        { title: t("employee"), key: "FULL_NAME_LA", align: "start" },
        { title: t("type"), key: "PUREPOSE", align: "start" },
        { title: t("branch"), key: "BR_NAME", align: "start" },
        { title: t("wrongTries"), key: "ATTEMPTS_USED", align: "start" },
        { title: t("lastLocked"), key: "LOCKED_AT", align: "start", sortable: false },
        { title: t("status"), key: "PASSCODE_STATUS", align: "start" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 150 },
      ]
);

onMounted(async () => {
  await onLoad();
  passcodeStore.acGetPasscodeType({ status: "A" });
  employeeStore.acGetEmployeeList({});
});

async function onLoad() {
  nuxtApp.$openLoading();
  await passcodeStore.acGetPasscodeList({
    user_name: "",
    team_id: "",
    section_id: "",
    branch_code: canDelete.value ? "" : loginStore.loginUser?.BR_CODE,
    purepose: "",
    status: "",
  });
  dataList.value = passcodeStore.getPasscodeList;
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

// UNLOCK_PASSCODE flips the lock: unlocks a locked passcode and locks an open one
const flipLock = (p: PasscodeInfoModel) =>
  passcodeStore.acUnlockPasscode({
    user_name: p.USER_NAME,
    action_by: loginStore.loginUser?.USER_NAME,
    purepose: p.PUREPOSE,
  });
const onUnlock = (p: PasscodeInfoModel) => confirmThen(t("confirmUnlockPasscode", { name: nameOf(p) }), () => flipLock(p));
const onLock = (p: PasscodeInfoModel) => confirmThen(t("confirmLockPasscode", { name: nameOf(p) }), () => flipLock(p));
const onToggle = (p: PasscodeInfoModel) =>
  confirmThen(isActive(p) ? t("confirmTurnOffPasscode", { name: nameOf(p) }) : t("confirmTurnOnPasscode", { name: nameOf(p) }), () =>
    passcodeStore.acInsertUpdatePasscode({
      user_name: p.USER_NAME,
      purepose: p.PUREPOSE,
      status: isActive(p) ? "U" : "A",
      action: ACTION_CODE.UPDATE,
    })
  );
const onDelete = (p: PasscodeInfoModel) =>
  confirmThen(t("AreYouSureToDelete"), () =>
    passcodeStore.acInsertUpdatePasscode({ user_name: p.USER_NAME, purepose: p.PUREPOSE, action: ACTION_CODE.DELETE })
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
