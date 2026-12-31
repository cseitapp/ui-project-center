<template>
  <div class="pc-page">
    <!-- People a branch manager looks after: one system at a time, their branch only -->
    <header class="pc-head">
      <span class="pc-head__icon">
        <Icon name="material-symbols:location-away-outline-rounded" size="1.6rem" />
      </span>
      <div class="pc-head__text">
        <h1 class="pc-head__title">{{ $t("branchUsersMenu") }}</h1>
        <p class="pc-head__sub">
          <template v-if="system">
            {{ branchNames }} · {{ $t("userCount", { n: people.length }, people.length) }}
            <template v-if="lockedCount"> · <span class="pc-head__locked">{{ $t("passcodeLockedCount", { n: lockedCount }) }}</span></template>
          </template>
          <template v-else>{{ $t("branchUsersHint") }}</template>
        </p>
      </div>
    </header>

    <div v-if="loaded && systems.length == 0" class="pc-empty pc-empty--page">
      <Icon name="material-symbols:location-off-outline-rounded" size="2.5rem" class="pc-empty__icon" />
      <p class="pc-empty__title">{{ $t("notBranchManager") }}</p>
      <p class="pc-empty__text">{{ $t("notBranchManagerHint") }}</p>
    </div>

    <v-card v-else-if="loaded" class="pc-table" rounded="lg" elevation="0">
      <div class="pc-table__toolbar">
        <v-select
          v-if="systems.length > 1"
          v-model="projectId"
          class="pc-table__system"
          :items="systemItems"
          :label="$t('system')"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
        />
        <p v-else class="pc-table__system-name">{{ systemName(systems[0]!) }}</p>
        <v-select
          v-if="system?.ALL_BRANCHES && branchItems.length > 1"
          v-model="branchFilter"
          class="pc-table__filter"
          :items="branchItems"
          :label="$t('branchName')"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
        />
        <v-text-field
          v-model="search"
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
      </div>

      <!-- Systems that use passcodes: accounts and passcodes on two tabs -->
      <v-tabs v-if="types.length" v-model="tab" color="primary" density="comfortable" class="bu-tabs">
        <v-tab value="account" class="text-none">
          {{ $t("accountTab") }}
          <span class="bu-tab-count">{{ people.length }}</span>
        </v-tab>
        <v-tab value="passcode" class="text-none">
          {{ $t("passcodeTitle") }}
          <span v-if="passcodeLockedCount" class="bu-tab-count bu-tab-count--locked">
            <Icon name="material-symbols:lock" size="0.8rem" /> {{ passcodeLockedCount }}
          </span>
        </v-tab>
      </v-tabs>

      <template v-if="!onPasscode">
      <!-- Select all shown; the bulk buttons appear once someone is selected -->
      <div v-if="shown.length" :class="['bu-bulk', { 'bu-bulk--on': selected.length }]">
        <v-checkbox-btn
          :model-value="allShown"
          :indeterminate="someShown"
          :aria-label="$t('selectAllShown')"
          density="compact"
          color="primary"
          class="bu-check"
          @update:model-value="toggleAll"
        />
        <span class="bu-bulk__label">{{ selected.length ? $t("selectedCount", { n: selected.length }) : $t("selectAllShown") }}</span>
        <template v-if="selected.length">
          <div class="bu-bulk__actions">
            <v-btn variant="outlined" size="small" rounded="lg" class="text-none pc-neutral" :disabled="!plan('device').todo.length" @click="onBulk('device')">
              <Icon name="material-symbols:phonelink-erase-rounded" size="1rem" class="mr-1 bu-btn-icon" />
              {{ $t("resetDevice") }}
            </v-btn>
            <v-btn variant="outlined" size="small" rounded="lg" class="text-none pc-neutral" :disabled="!plan('unlock').todo.length" @click="onBulk('unlock')">
              <Icon name="material-symbols:lock-open-right-outline-rounded" size="1rem" class="mr-1 bu-btn-icon" />
              {{ $t("unlock") }}
            </v-btn>
            <v-btn variant="outlined" size="small" rounded="lg" class="text-none pc-neutral" @click="onBulk('password')">
              <Icon name="material-symbols:lock-reset-rounded" size="1rem" class="mr-1 bu-btn-icon" />
              {{ $t("resetPasswordTo", { password: DEFAULT_PASSWORD }) }}
            </v-btn>
            <v-btn variant="text" size="small" rounded="lg" color="primary" class="text-none" @click="selected = []">
              {{ $t("clearSelection") }}
            </v-btn>
          </div>
        </template>
      </div>

      <ul v-if="shown.length" class="bu-list">
        <li v-for="u in shown" :key="u.USER_NAME" :class="['bu-row', { 'bu-row--selected': selected.includes(u.USER_NAME) }]">
          <v-checkbox-btn
            v-model="selected"
            :value="u.USER_NAME"
            :aria-label="$t('selectPerson', { name: nameOf(u) })"
            density="compact"
            color="primary"
            class="bu-check"
          />
          <base-avatar :picture="u.PICTURE" size="40" />
          <div class="bu-row__who">
            <span class="bu-row__name">
              {{ nameOf(u) }}
              <span v-if="u.IS_SELF" class="bu-you">{{ $t("you") }}</span>
            </span>
            <span class="bu-row__meta">
              <span class="pc-code">{{ u.USER_NAME }}</span>
              <span v-if="roleOf(u)">· {{ roleOf(u) }}</span>
              <span v-if="secOf(u)" class="d-none d-sm-inline">· {{ secOf(u) }}</span>
              <span v-if="system?.ALL_BRANCHES && brOf(u)">· {{ brOf(u) }}</span>
            </span>
          </div>
          <div class="bu-row__state">
            <span v-if="u.IS_LOCK == 1" class="bu-locked">
              <Icon name="material-symbols:lock" size="0.95rem" /> {{ $t("lockedState") }}
            </span>
            <span class="bu-row__device">
              <Icon
                :name="u.HAS_DEVICE ? 'material-symbols:smartphone-outline-rounded' : 'material-symbols:mobile-off-outline-rounded'"
                size="1rem"
              />
              {{ u.HAS_DEVICE ? u.OS_SYSTEM || $t("device") : $t("statusNoDevice") }}
            </span>
            <span class="bu-row__last d-none d-md-inline">{{ u.LAST_LOGIN || $t("neverLoggedIn") }}</span>
          </div>
          <div class="bu-row__actions">
            <v-btn
              v-if="u.IS_LOCK == 1"
              variant="outlined"
              size="small"
              rounded="lg"
              class="text-none pc-neutral"
              @click="onUnlock(u)"
            >
              <Icon name="material-symbols:lock-open-right-outline-rounded" size="1rem" class="mr-1 bu-btn-icon" />
              {{ $t("unlock") }}
            </v-btn>
            <v-menu location="bottom end">
              <template #activator="{ props: menu }">
                <v-btn v-bind="menu" icon="" variant="text" size="small" :aria-label="$t('moreActionsFor', { name: nameOf(u) })">
                  <Icon name="material-symbols:more-vert" size="1.25rem" />
                </v-btn>
              </template>
              <v-list density="compact" rounded="lg">
                <!-- Never one's own device -->
                <v-list-item :disabled="!u.HAS_DEVICE || u.IS_SELF" @click="onResetDevice(u)">
                  <template #prepend>
                    <Icon name="material-symbols:phonelink-erase-rounded" size="1.2rem" class="mr-3" />
                  </template>
                  <v-list-item-title>{{ $t("resetDevice") }}</v-list-item-title>
                </v-list-item>
                <v-list-item @click="onResetPassword(u)">
                  <template #prepend>
                    <Icon name="material-symbols:lock-reset-rounded" size="1.2rem" class="mr-3" />
                  </template>
                  <v-list-item-title>{{ $t("resetPasswordTo", { password: DEFAULT_PASSWORD }) }}</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </div>
        </li>
      </ul>
      <div v-else class="pc-empty">
        <Icon name="material-symbols:group-off-outline-rounded" size="2.5rem" class="pc-empty__icon" />
        <template v-if="people.length == 0">
          <p class="pc-empty__title">{{ $t("noBranchUsers") }}</p>
        </template>
        <template v-else>
          <p class="pc-empty__title">{{ $t("noUserFound") }}</p>
          <v-btn variant="outlined" rounded="lg" class="text-none mt-3 pc-neutral" @click="search = ''">
            {{ $t("clearSearch") }}
          </v-btn>
        </template>
      </div>
      </template>

      <!-- Passcode tab: one row per person, every type the system uses -->
      <template v-else>
        <div class="bu-filters">
          <v-select
            v-model="pcType"
            class="bu-filters__select"
            :items="typeItems"
            :label="$t('passcodeType')"
            variant="outlined"
            density="compact"
            rounded="lg"
            color="primary"
            hide-details
            clearable
          />
          <v-select
            v-model="pcState"
            class="bu-filters__select"
            :items="stateItems"
            :label="$t('status')"
            variant="outlined"
            density="compact"
            rounded="lg"
            color="primary"
            hide-details
            clearable
          />
        </div>

        <div v-if="shownPc.length" :class="['bu-bulk', { 'bu-bulk--on': pcSelected.length }]">
          <v-checkbox-btn
            :model-value="allPcShown"
            :indeterminate="somePcShown"
            :aria-label="$t('selectAllShown')"
            density="compact"
            color="primary"
            class="bu-check"
            @update:model-value="togglePcAll"
          />
          <span class="bu-bulk__label">{{ pcSelected.length ? $t("selectedCount", { n: pcSelected.length }) : $t("selectAllShown") }}</span>
          <div v-if="pcSelected.length" class="bu-bulk__actions">
            <v-btn
              variant="outlined"
              size="small"
              rounded="lg"
              class="text-none pc-neutral"
              :disabled="!pcPlan.todo.length"
              @click="onBulkPasscodeUnlock"
            >
              <Icon name="material-symbols:lock-open-right-outline-rounded" size="1rem" class="mr-1 bu-btn-icon" />
              {{ $t("unlockPasscode") }}
            </v-btn>
            <v-btn variant="text" size="small" rounded="lg" color="primary" class="text-none" @click="pcSelected = []">
              {{ $t("clearSelection") }}
            </v-btn>
          </div>
        </div>

        <ul v-if="shownPc.length" class="bu-list">
          <li v-for="u in shownPc" :key="u.USER_NAME" :class="['bu-row', { 'bu-row--selected': pcSelected.includes(u.USER_NAME) }]">
            <v-checkbox-btn
              v-model="pcSelected"
              :value="u.USER_NAME"
              :aria-label="$t('selectPerson', { name: nameOf(u) })"
              density="compact"
              color="primary"
              class="bu-check"
            />
            <base-avatar :picture="u.PICTURE" size="40" />
            <div class="bu-row__who">
              <span class="bu-row__name">
                {{ nameOf(u) }}
                <span v-if="u.IS_SELF" class="bu-you">{{ $t("you") }}</span>
              </span>
              <span class="bu-row__meta">
                <span class="pc-code">{{ u.USER_NAME }}</span>
                <span v-if="secOf(u)" class="d-none d-sm-inline">· {{ secOf(u) }}</span>
                <span v-if="system?.ALL_BRANCHES && brOf(u)">· {{ brOf(u) }}</span>
              </span>
            </div>
            <div class="bu-row__passcodes">
              <span v-for="c in passcodeChips(u, types)" :key="c.code" :class="['bu-pc', 'bu-pc--' + c.state]">
                <Icon :name="PC_ICONS[c.state]" size="0.9rem" />
                {{ c.name }} · {{ pcStateText(c.state) }}
              </span>
            </div>
            <div class="bu-row__actions">
              <!-- One locked passcode: unlock here; more: pick the type in the menu -->
              <v-btn
                v-if="lockedCodes(u).length == 1"
                variant="outlined"
                size="small"
                rounded="lg"
                class="text-none pc-neutral"
                @click="onPasscodeUnlock(u, lockedCodes(u)[0]!)"
              >
                <Icon name="material-symbols:lock-open-right-outline-rounded" size="1rem" class="mr-1 bu-btn-icon" />
                {{ $t("unlock") }}
              </v-btn>
              <v-menu location="bottom end">
                <template #activator="{ props: menu }">
                  <v-btn v-bind="menu" icon="" variant="text" size="small" :aria-label="$t('moreActionsFor', { name: nameOf(u) })">
                    <Icon name="material-symbols:more-vert" size="1.25rem" />
                  </v-btn>
                </template>
                <v-list density="compact" rounded="lg" class="bu-pc-menu">
                  <template v-for="c in passcodeChips(u, types)" :key="c.code">
                    <v-divider v-if="c.code != types[0]?.TYPE_CODE" class="my-1" />
                    <v-list-subheader>{{ $t("passcodeOfType", { type: c.name }) }}</v-list-subheader>
                    <v-list-item v-if="c.state == 'none'" :disabled="!c.canAdd" @click="onPasscodeAdd(u, c.code)">
                      <template #prepend>
                        <Icon name="material-symbols:add-rounded" size="1.2rem" class="mr-3" />
                      </template>
                      <v-list-item-title>{{ $t("addPasscode") }}</v-list-item-title>
                    </v-list-item>
                    <template v-else>
                      <v-list-item v-if="c.canUnlock" @click="onPasscodeUnlock(u, c.code)">
                        <template #prepend>
                          <Icon name="material-symbols:lock-open-right-outline-rounded" size="1.2rem" class="mr-3" />
                        </template>
                        <v-list-item-title>{{ $t("unlockPasscode") }}</v-list-item-title>
                      </v-list-item>
                      <v-list-item :disabled="!c.canReset" @click="onPasscodeReset(u, c.code)">
                        <template #prepend>
                          <Icon name="material-symbols:password-rounded" size="1.2rem" class="mr-3" />
                        </template>
                        <v-list-item-title>{{ $t("resetPasscode") }}</v-list-item-title>
                      </v-list-item>
                      <v-list-item v-if="c.canToggle" @click="onPasscodeStatus(u, c.code, !c.on)">
                        <template #prepend>
                          <Icon
                            :name="c.on ? 'material-symbols:toggle-off-outline' : 'material-symbols:toggle-on-outline'"
                            size="1.2rem"
                            class="mr-3"
                          />
                        </template>
                        <v-list-item-title>{{ c.on ? $t("turnOffPasscode") : $t("turnOnPasscode") }}</v-list-item-title>
                      </v-list-item>
                    </template>
                  </template>
                </v-list>
              </v-menu>
            </div>
          </li>
        </ul>
        <div v-else class="pc-empty">
          <Icon name="material-symbols:password-rounded" size="2.5rem" class="pc-empty__icon" />
          <p class="pc-empty__title">{{ people.length == 0 ? $t("noBranchUsers") : $t("noUserFound") }}</p>
          <v-btn
            v-if="people.length"
            variant="outlined"
            rounded="lg"
            class="text-none mt-3 pc-neutral"
            @click="clearPcFilters"
          >
            {{ $t("clearFilter") }}
          </v-btn>
        </div>
      </template>
    </v-card>
    <passcode-form-dialog ref="passcodeDialog" @saved="load" />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

// Not a menu in the database: any signed-in user may open it, and the API answers only for
// branch managers (MN_TYPE "B"). Every action is checked again there.
definePageMeta({
  layout: "custom",
  middleware: ["auth"],
});

const nuxtApp: any = useNuxtApp();
const route = useRoute();
const router = useRouter();
const { t, locale } = useI18n();
const userStore = useUserStore();
const loginStore = useLoginStore();
const passcodeStore = usePasscodeStore();

const systems = ref<BranchSystemModel[]>([]);
const people = ref<BranchUserModel[]>([]);
const projectId = ref<string>(String(route.query.system ?? ""));
const search = ref<string | null>("");
const loaded = ref(false);
// The passcode types the chosen system uses (none: no passcode rows or actions)
const types = ref<ProjectPasscodeTypeModel[]>([]);
const passcodeDialog = ref();

const en = computed(() => locale.value == "en");
const nameOf = (u: BranchUserModel) => (en.value ? u.FULL_NAME_EN || u.FULL_NAME_LA : u.FULL_NAME_LA) || u.USER_NAME;
const roleOf = (u: BranchUserModel) => (en.value ? u.ROLE_NAME_EN || u.ROLE_NAME_LA : u.ROLE_NAME_LA);
const secOf = (u: BranchUserModel) => (en.value ? u.SEC_NAME_EN || u.SEC_NAME : u.SEC_NAME);
const systemName = (s: BranchSystemModel) => (en.value ? s.PRO_NAME_EN || s.PRO_NAME_LA : s.PRO_NAME_LA) || s.PRO_ID;

const system = computed(() => systems.value.find((s) => s.PRO_ID == projectId.value));
const systemItems = computed(() => systems.value.map((s) => ({ title: systemName(s), value: s.PRO_ID })));
const brOf = (u: { BR_NAME?: string; BR_NAME_EN?: string; BR_CODE?: string }) =>
  (en.value ? u.BR_NAME_EN || u.BR_NAME : u.BR_NAME) || u.BR_CODE || "";
const branchNames = computed(() =>
  system.value?.ALL_BRANCHES ? t("allBranches") : (system.value?.BRANCHES ?? []).map(brOf).join(", ")
);
// An assistant sees every branch, so they can narrow it down
const branchFilter = ref<string | null>(null);
const branchItems = computed(() => {
  const seen = new Map<string, string>();
  for (const u of people.value) if (u.BR_CODE && !seen.has(u.BR_CODE)) seen.set(u.BR_CODE, brOf(u));
  return [...seen].map(([value, title]) => ({ value, title })).sort((a, b) => a.title.localeCompare(b.title));
});
const lockedCount = computed(() => people.value.filter((u) => u.IS_LOCK == 1).length);
// Search and branch: both tabs
const found = computed(() =>
  searchPeople(people.value, search.value).filter((u) => !branchFilter.value || u.BR_CODE == branchFilter.value)
);
const shown = computed(() => sortPeople(found.value));

// ---- Tabs: only for a system that uses passcodes; kept in the URL ----
type Tab = "account" | "passcode";
const tab = ref<Tab>(route.query.tab == "passcode" ? "passcode" : "account");
const onPasscode = computed(() => types.value.length > 0 && tab.value == "passcode");
const pcType = ref<string | null>(null);
const pcState = ref<PasscodeState | null>(null);
const clearPcFilters = () => {
  pcType.value = pcState.value = null;
  search.value = "";
  branchFilter.value = null;
};
const typeItems = computed(() => types.value.map((ty) => ({ value: ty.TYPE_CODE, title: ty.TYPE_NAME || ty.TYPE_CODE })));
const stateItems = computed(() =>
  (["locked", "on", "off", "none"] as PasscodeState[]).map((value) => ({ value, title: pcStateText(value) }))
);
const shownPc = computed(() =>
  sortByPasscode(filterByPasscode(found.value, types.value, pcType.value, pcState.value), types.value)
);
const passcodeLockedCount = computed(() =>
  people.value.reduce((n, u) => n + passcodeChips(u, types.value).filter((c) => c.state == "locked").length, 0)
);
const lockedCodes = (u: BranchUserModel) =>
  passcodeChips(u, types.value)
    .filter((c) => c.canUnlock)
    .map((c) => c.code);

// ---- Selection: user names; cleared when the list is loaded again ----
const selected = ref<string[]>([]);
const selectedRows = computed(() => people.value.filter((u) => selected.value.includes(u.USER_NAME)));
const allShown = computed(() => shown.value.length > 0 && shown.value.every((u) => selected.value.includes(u.USER_NAME)));
const someShown = computed(() => !allShown.value && shown.value.some((u) => selected.value.includes(u.USER_NAME)));
const toggleAll = () => {
  const names = shown.value.map((u) => u.USER_NAME);
  selected.value = allShown.value
    ? selected.value.filter((n) => !names.includes(n))
    : [...new Set([...selected.value, ...names])];
};
const plan = (kind: BulkKind) => bulkPlan(selectedRows.value, kind);

// Passcode tab selection, apart from the accounts one
const pcSelected = ref<string[]>([]);
const allPcShown = computed(() => shownPc.value.length > 0 && shownPc.value.every((u) => pcSelected.value.includes(u.USER_NAME)));
const somePcShown = computed(() => !allPcShown.value && shownPc.value.some((u) => pcSelected.value.includes(u.USER_NAME)));
const togglePcAll = () => {
  const names = shownPc.value.map((u) => u.USER_NAME);
  pcSelected.value = allPcShown.value
    ? pcSelected.value.filter((n) => !names.includes(n))
    : [...new Set([...pcSelected.value, ...names])];
};
const pcPlan = computed(() =>
  passcodeUnlockPlan(
    people.value.filter((u) => pcSelected.value.includes(u.USER_NAME)),
    types.value,
    pcType.value
  )
);
watch(tab, (value) => {
  selected.value = [];
  pcSelected.value = [];
  router.replace({ query: { ...route.query, tab: value == "passcode" ? "passcode" : undefined } });
});

const load = async () => {
  nuxtApp.$openLoading();
  try {
    const result: ResponseModel & {
      SYSTEMS?: BranchSystemModel[];
      PRO_ID?: string;
      TYPES?: ProjectPasscodeTypeModel[];
    } = await projectService.branchUsers({
      project_id: projectId.value,
    });
    if (result.ERROR_CODE != "00") {
      nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
      return;
    }
    selected.value = [];
    pcSelected.value = [];
    systems.value = result.SYSTEMS ?? [];
    types.value = result.TYPES ?? [];
    people.value = dataOf<BranchUserModel>(result);
    if (result.PRO_ID) projectId.value = String(result.PRO_ID);
  } finally {
    loaded.value = true;
    nuxtApp.$closeLoading();
  }
};
onMounted(load);
watch(projectId, (id, old) => {
  if (!old || !id) return;
  router.replace({ query: { ...route.query, system: id } });
  search.value = "";
  branchFilter.value = null;
  pcType.value = pcState.value = null;
  load();
});

// Asks first, runs the change, then answers and reloads
function confirmThen(question: string, run: () => Promise<ResponseModel>, done: string) {
  nuxtApp
    .$openAlert("Q", question)
    .then(async () => {
      nuxtApp.$openLoading();
      const result = await run();
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") nuxtApp.$openAlert("S", done).then(load);
      else nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    })
    .catch(() => {});
}

const by = () => loginStore.loginUser?.USER_NAME;
const target = (u: BranchUserModel) => ({ project_id: u.PRO_ID, user_name: u.USER_NAME });

const onResetDevice = (u: BranchUserModel) =>
  confirmThen(
    t("confirmResetDeviceOf", { name: nameOf(u), system: system.value ? systemName(system.value) : u.PRO_ID }),
    () => userStore.acResetDeviceCode({ ...target(u), user: by() }),
    t("deviceResetDone", { name: nameOf(u) })
  );
const onResetPassword = (u: BranchUserModel) =>
  confirmThen(
    t("confirmResetDefaultPassword", { name: nameOf(u), password: DEFAULT_PASSWORD }),
    () =>
      userStore.acResetPasswordUserLogin({
        ...target(u),
        new_password: DEFAULT_PASSWORD,
        confirm_password: DEFAULT_PASSWORD,
        action_by: by(),
      }),
    t("passwordResetDone", { name: nameOf(u), password: DEFAULT_PASSWORD })
  );
// ---- Bulk: one person at a time, so the API checks and logs each ----
const runBulk = (kind: BulkKind, u: BranchUserModel) =>
  kind == "device"
    ? userStore.acResetDeviceCode({ ...target(u), user: by() })
    : kind == "unlock"
      ? userStore.acUnlockUserLogin({ ...target(u), action_by: by() })
      : userStore.acResetPasswordUserLogin({
          ...target(u),
          new_password: DEFAULT_PASSWORD,
          confirm_password: DEFAULT_PASSWORD,
          action_by: by(),
        });

const onBulk = (kind: BulkKind) => {
  const { todo, skipped } = plan(kind);
  if (todo.length == 0) return nuxtApp.$openAlert("W", t("bulkNoneCan"));
  const n = todo.length;
  const question =
    kind == "device"
      ? t("bulkResetConfirm", { n }, n)
      : kind == "unlock"
        ? t("bulkUnlockConfirm", { n }, n)
        : t("bulkPasswordConfirm", { n, password: DEFAULT_PASSWORD }, n);
  const skip = skipped.length
    ? " " + t(kind == "device" ? "bulkSkipNoDevice" : "bulkSkipNotLocked", { n: skipped.length }, skipped.length)
    : "";
  nuxtApp
    .$openAlert("Q", question + skip)
    .then(async () => {
      nuxtApp.$openLoading();
      const { done, failed } = await runEachPerson(todo, (u) => runBulk(kind, u));
      nuxtApp.$closeLoading();
      if (failed.length == 0) return nuxtApp.$openAlert("S", t("bulkDone", { n: done }, done)).then(load);
      const names = failed.map((f) => `${nameOf(f.item)} (${f.error})`).join(", ");
      nuxtApp.$openAlert("E", t("bulkPartly", { done, failed: failed.length, names })).then(load);
    })
    .catch(() => {});
};

// The API refuses an account that is not locked: UNLOCK_USER_LOGIN would lock it
const onUnlock = (u: BranchUserModel) =>
  confirmThen(
    t("confirmUnlockUser", { name: nameOf(u) }),
    () => userStore.acUnlockUserLogin({ ...target(u), action_by: by() }),
    t("unlockDone", { name: nameOf(u) })
  );

// ---- Passcodes: only of the types this system uses; the API checks each again ----
const PC_ICONS: Record<PasscodeState, string> = {
  none: "material-symbols:remove-rounded",
  locked: "material-symbols:lock",
  off: "material-symbols:toggle-off-outline",
  on: "material-symbols:check-rounded",
};
const pcStateText = (state: PasscodeState) =>
  state == "none" ? t("passcodeStateNone") : state == "locked" ? t("lockedState") : state == "on" ? t("statusOn") : t("statusOff");
// What the passcode dialog shows of the person
const passcodeRow = (u: BranchUserModel, code: string) =>
  ({
    USER_NAME: u.USER_NAME,
    PUREPOSE: code,
    FULL_NAME_LA: u.FULL_NAME_LA,
    FULL_NAME_EN: u.FULL_NAME_EN,
    PICTURE: u.PICTURE,
    BR_NAME: u.BR_NAME,
    BR_NAME_EN: u.BR_NAME_EN,
    SEC_NAME: u.SEC_NAME,
    SEC_NAME_EN: u.SEC_NAME_EN,
  }) as PasscodeInfoModel;
const onPasscodeAdd = (u: BranchUserModel, code: string) => passcodeDialog.value?.openAddFor(passcodeRow(u, code), u.PRO_ID);
const onPasscodeReset = (u: BranchUserModel, code: string) =>
  passcodeDialog.value?.openResetFor(passcodeRow(u, code), u.PRO_ID);
// The API refuses a passcode that is not locked: UNLOCK_PASSCODE would lock it
const onPasscodeUnlock = (u: BranchUserModel, code: string) =>
  confirmThen(
    t("confirmUnlockPasscode", { name: nameOf(u) }),
    () => passcodeStore.acUnlockPasscode({ ...target(u), purepose: code, action_by: by() }),
    t("passcodeUnlockDone", { name: nameOf(u) })
  );
// One at a time, so the API checks and logs each; only locked ones (UNLOCK_PASSCODE flips)
const onBulkPasscodeUnlock = () => {
  const { todo, skipped } = pcPlan.value;
  if (todo.length == 0) return nuxtApp.$openAlert("W", t("bulkNoneCan"));
  const n = todo.length;
  const skip = skipped.length ? " " + t("bulkSkipNoLockedPasscode", { n: skipped.length }, skipped.length) : "";
  nuxtApp
    .$openAlert("Q", t("bulkPasscodeUnlockConfirm", { n }, n) + skip)
    .then(async () => {
      nuxtApp.$openLoading();
      const { done, failed } = await runEachPerson(todo, ({ person, code }) =>
        passcodeStore.acUnlockPasscode({ ...target(person), purepose: code, action_by: by() })
      );
      nuxtApp.$closeLoading();
      if (failed.length == 0) return nuxtApp.$openAlert("S", t("passcodeBulkDone", { n: done }, done)).then(load);
      const names = failed.map((f) => `${nameOf(f.item.person)} ${f.item.code} (${f.error})`).join(", ");
      nuxtApp.$openAlert("E", t("passcodeBulkPartly", { done, failed: failed.length, names })).then(load);
    })
    .catch(() => {});
};
const onPasscodeStatus = (u: BranchUserModel, code: string, on: boolean) =>
  confirmThen(
    t(on ? "confirmTurnOnPasscode" : "confirmTurnOffPasscode", { name: nameOf(u) }),
    () =>
      passcodeStore.acInsertUpdatePasscode({ ...target(u), purepose: code, status: on ? "A" : "U", action: ACTION_CODE.UPDATE }),
    t(on ? "passcodeOnDone" : "passcodeOffDone", { name: nameOf(u) })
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
.pc-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.bu-btn-icon {
  color: inherit;
}

.bu-bulk {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  min-height: 48px;
  padding: 6px 16px;
  border-bottom: 1px solid var(--color-line);
  font-size: 13px;
  color: var(--color-text-subtle);
}
.bu-bulk--on {
  background: var(--color-surface-page);
  color: var(--color-text-strong);
  font-weight: 600;
}
.bu-bulk__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-left: auto;
  font-weight: 400;
}
.bu-check {
  flex: none;
  margin-left: -8px;
}
.bu-row--selected {
  background: var(--color-surface-page);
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
.pc-table__system {
  flex: 0 1 280px;
  min-width: 200px;
}
.pc-table__system-name {
  font-weight: 600;
  color: var(--color-text-strong);
  margin-right: auto;
}
.pc-table__filter {
  flex: 0 1 200px;
  min-width: 150px;
}
.pc-table__search {
  flex: 1 1 220px;
  max-width: 280px;
}
.pc-table__search-icon {
  color: var(--color-text-subtle);
}

.bu-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.bu-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 64px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--color-line);
}
.bu-row:last-child {
  border-bottom: 0;
}
.bu-row:hover {
  background: var(--color-surface-page);
}
.bu-row__who {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
}
.bu-row__name {
  font-weight: 600;
  color: var(--color-text-strong);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bu-row__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.bu-row__state {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: var(--color-text-subtle);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.bu-row__device {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 112px;
}
.bu-row__last {
  min-width: 140px;
  text-align: end;
}
.bu-tabs {
  border-bottom: 1px solid var(--color-line);
  padding: 0 8px;
}
.bu-tab-count {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-left: 8px;
  padding: 0 6px;
  min-width: 20px;
  height: 20px;
  border-radius: 10px;
  background: var(--color-surface-page);
  border: 1px solid var(--color-line);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
}
.bu-tab-count--locked {
  border-color: rgb(var(--v-theme-error));
  color: rgb(var(--v-theme-error));
  font-weight: 600;
}
.bu-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-line);
}
.bu-filters__select {
  flex: 0 1 220px;
  min-width: 160px;
}
.bu-row__passcodes {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px 6px;
}
.bu-pc {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface);
  font-size: 12px;
  color: var(--color-text-subtle);
  white-space: nowrap;
}
.bu-pc--on {
  color: var(--color-text-strong);
}
.bu-pc--locked {
  border-color: rgb(var(--v-theme-error));
  color: rgb(var(--v-theme-error));
  font-weight: 600;
}
.bu-pc--none {
  border-style: dashed;
}
.bu-you {
  display: inline-flex;
  align-items: center;
  height: 20px;
  margin-left: 6px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface-page);
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text-subtle);
  vertical-align: middle;
}
.bu-locked {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: rgb(var(--v-theme-error));
  font-weight: 600;
}
/* Same width with or without Unlock, so the columns line up */
.bu-row__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  flex: none;
  min-width: 136px;
}
.pc-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
  white-space: nowrap;
}

.pc-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
  text-align: center;
}
.pc-empty--page {
  border: 1px solid var(--color-line);
  border-radius: 10px;
}
.pc-empty__icon {
  color: var(--color-text-subtle);
  margin-bottom: 8px;
}
.pc-empty__title {
  font-weight: 600;
  color: var(--color-text-strong);
}
.pc-empty__text {
  color: var(--color-text-subtle);
  max-width: 420px;
}

@media (max-width: 600px) {
  .bu-row {
    flex-wrap: wrap;
  }
  .bu-row__who {
    flex: 1 1 0;
  }
  .bu-row__actions {
    min-width: 0;
  }
  .bu-row__state,
  .bu-row__passcodes {
    order: 3;
    justify-content: flex-start;
    flex-basis: 100%;
    padding-left: 92px; /* past the checkbox and the picture */
  }
}
</style>
