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

      <ul v-if="shown.length" class="bu-list">
        <li v-for="u in shown" :key="u.USER_NAME" class="bu-row">
          <base-avatar :picture="u.PICTURE" size="40" />
          <div class="bu-row__who">
            <span class="bu-row__name">{{ nameOf(u) }}</span>
            <span class="bu-row__meta">
              <span class="pc-code">{{ u.USER_NAME }}</span>
              <span v-if="roleOf(u)">· {{ roleOf(u) }}</span>
              <span v-if="secOf(u)" class="d-none d-sm-inline">· {{ secOf(u) }}</span>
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
                <v-list-item :disabled="!u.HAS_DEVICE" @click="onResetDevice(u)">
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
    </v-card>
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

const systems = ref<BranchSystemModel[]>([]);
const people = ref<BranchUserModel[]>([]);
const projectId = ref<string>(String(route.query.system ?? ""));
const search = ref<string | null>("");
const loaded = ref(false);

const en = computed(() => locale.value == "en");
const nameOf = (u: BranchUserModel) => (en.value ? u.FULL_NAME_EN || u.FULL_NAME_LA : u.FULL_NAME_LA) || u.USER_NAME;
const roleOf = (u: BranchUserModel) => (en.value ? u.ROLE_NAME_EN || u.ROLE_NAME_LA : u.ROLE_NAME_LA);
const secOf = (u: BranchUserModel) => (en.value ? u.SEC_NAME_EN || u.SEC_NAME : u.SEC_NAME);
const systemName = (s: BranchSystemModel) => (en.value ? s.PRO_NAME_EN || s.PRO_NAME_LA : s.PRO_NAME_LA) || s.PRO_ID;

const system = computed(() => systems.value.find((s) => s.PRO_ID == projectId.value));
const systemItems = computed(() => systems.value.map((s) => ({ title: systemName(s), value: s.PRO_ID })));
const branchNames = computed(() =>
  (system.value?.BRANCHES ?? []).map((b) => (en.value ? b.BR_NAME_EN || b.BR_NAME : b.BR_NAME) || b.BR_CODE).join(", ")
);
const lockedCount = computed(() => people.value.filter((u) => u.IS_LOCK == 1).length);
const shown = computed(() => sortPeople(searchPeople(people.value, search.value)));

const load = async () => {
  nuxtApp.$openLoading();
  try {
    const result: ResponseModel & { SYSTEMS?: BranchSystemModel[]; PRO_ID?: string } = await projectService.branchUsers({
      project_id: projectId.value,
    });
    if (result.ERROR_CODE != "00") {
      nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
      return;
    }
    systems.value = result.SYSTEMS ?? [];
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
// The API refuses an account that is not locked: UNLOCK_USER_LOGIN would lock it
const onUnlock = (u: BranchUserModel) =>
  confirmThen(
    t("confirmUnlockUser", { name: nameOf(u) }),
    () => userStore.acUnlockUserLogin({ ...target(u), action_by: by() }),
    t("unlockDone", { name: nameOf(u) })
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
  .bu-row__state {
    order: 3;
    flex-basis: 100%;
    padding-left: 52px;
  }
}
</style>
