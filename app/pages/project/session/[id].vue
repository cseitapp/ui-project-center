<template>
  <div class="ss-page">
    <nuxt-link :to="backTo" class="ss-page__back">
      <Icon name="material-symbols:arrow-back-rounded" size="1.1rem" />
      {{ systemName || $t("backToList") }}
    </nuxt-link>

    <header class="ss-head">
      <span class="ss-head__icon">
        <Icon :name="item?.PRO_ICON || 'gg:website'" size="1.6rem" />
      </span>
      <div class="ss-head__text">
        <div class="ss-head__title-row">
          <h1 class="ss-head__title">{{ $t("sessions") }}</h1>
          <span v-if="item" class="ss-head__code">{{ item.PRO_ID }}</span>
        </div>
        <p class="ss-head__sub">
          {{ $t("activeSessionCount", { n: counts.A }, counts.A) }}
          <span v-if="onlineUsers != null" class="ss-head__online">
            <span class="ss-head__dot" aria-hidden="true" />
            {{ $t("onlineUserCount", { n: onlineUsers }, onlineUsers) }}
          </span>
        </p>
      </div>
      <div class="ss-head__actions">
        <v-btn variant="outlined" rounded="lg" height="40" class="text-none ss-neutral" @click="onLoad">
          <Icon name="material-symbols:refresh-rounded" size="1.2rem" class="mr-1" />
          {{ $t("refresh") }}
        </v-btn>
        <v-btn
          v-if="canRevoke"
          variant="outlined"
          rounded="lg"
          height="40"
          class="text-none ss-danger"
          :disabled="counts.A == 0"
          @click="revokeDialog.show({ kind: 'all', count: counts.A })"
        >
          <Icon name="material-symbols:logout-rounded" size="1.2rem" class="mr-1" />
          {{ $t("revokeAllSessions") }}
        </v-btn>
      </div>
    </header>

    <v-card class="ss-table" rounded="lg" elevation="0">
      <div class="ss-table__toolbar">
        <v-text-field
          v-model="txtSearch"
          class="ss-table__search"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
          :placeholder="$t('searchSessionHint')"
          :aria-label="$t('Search')"
        >
          <template #prepend-inner>
            <Icon name="material-symbols:search-rounded" size="1.25rem" class="ss-muted" />
          </template>
        </v-text-field>
        <v-select
          v-model="days"
          class="ss-table__filter"
          :items="dayItems"
          :label="$t('period')"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
        />
        <v-chip-group v-model="filterStatus" mandatory class="ss-chips" :aria-label="$t('status')">
          <v-chip
            v-for="c in statusChips"
            :key="c.value"
            :value="c.value"
            variant="outlined"
            size="small"
            class="ss-chip"
            selected-class="ss-chip--on"
          >
            {{ c.title }}
            <span class="ss-chip__n">{{ c.n }}</span>
          </v-chip>
        </v-chip-group>
        <p class="ss-table__note">
          {{ $t("sessionListNote", { n: days }) }}
          <span v-if="truncated" class="ss-table__more">
            {{ $t("sessionListTruncated", { n: dataList.length, total: counts.all }) }}
          </span>
        </p>
      </div>

      <v-data-table
        v-model:page="page"
        class="ss-table__grid"
        :headers="headers"
        :items="filteredList"
        :items-per-page="12"
        :items-per-page-options="[12, 24, 48]"
        :items-per-page-text="$t('itemShowing')"
        :hide-default-header="mobile"
        item-value="SESSION_ID"
        density="comfortable"
      >
        <template v-if="mobile" #item="{ item }: any">
          <tr class="ss-row-mobile">
            <td>
              <span class="ss-name">{{ nameOf(item) }}</span>
              <span class="ss-meta">
                <span class="ss-code">{{ item.USER_NAME }}</span>
                <span>{{ roleOf(item) }}</span>
              </span>
              <span class="ss-meta">{{ $t("sessionStarted") }} {{ item.CREATED_AT }}</span>
              <span v-if="item.IP_ADDRESS || deviceLabel(item.USER_AGENT)" class="ss-meta">
                {{ [item.IP_ADDRESS, deviceLabel(item.USER_AGENT)].filter(Boolean).join(" · ") }}
              </span>
              <span class="ss-meta"><project-session-status :item="item" /></span>
            </td>
            <td class="text-end ss-row-mobile__action">
              <project-session-row-actions
                :name="nameOf(item)"
                :active="item.SESSION_STATUS == 'A'"
                :user-active="activeOf(item.USER_NAME)"
                :can-revoke="canRevoke"
                @tokens="tokenDialog.show(item, nameOf(item))"
                @revoke="revokeDialog.show({ kind: 'one', session: item, name: nameOf(item) })"
                @revoke-user="revokeDialog.show({ kind: 'user', userName: item.USER_NAME, name: nameOf(item), count: activeOf(item.USER_NAME) })"
              />
            </td>
          </tr>
        </template>

        <template #item.USER_NAME="{ item }: any">
          <div class="ss-user">
            <span class="ss-name">{{ nameOf(item) }}</span>
            <span class="ss-code">{{ item.USER_NAME }}</span>
          </div>
        </template>
        <template #item.ROLE_NAME_LA="{ item }: any">{{ roleOf(item) }}</template>
        <template #item.IP_ADDRESS="{ item }: any">
          <div class="ss-user">
            <span class="ss-code ss-code--strong">{{ item.IP_ADDRESS || "—" }}</span>
            <span v-if="deviceLabel(item.USER_AGENT)" class="ss-device" :title="item.USER_AGENT">
              {{ deviceLabel(item.USER_AGENT) }}
            </span>
          </div>
        </template>
        <template #item.CREATED_AT="{ item }: any"><span class="ss-date">{{ item.CREATED_AT }}</span></template>
        <template #item.LAST_REFRESH_AT="{ item }: any">
          <div class="ss-user">
            <span class="ss-date">{{ item.LAST_REFRESH_AT || "—" }}</span>
            <span v-if="item.LAST_SEEN_AT" class="ss-device">{{ $t("lastSeenAt", { at: item.LAST_SEEN_AT }) }}</span>
          </div>
        </template>
        <template #item.EXPIRE_AT="{ item }: any"><span class="ss-date">{{ item.EXPIRE_AT }}</span></template>
        <template #item.SESSION_STATUS="{ item }: any"><project-session-status :item="item" /></template>
        <template #item.ACTION="{ item }: any">
          <project-session-row-actions
            :name="nameOf(item)"
            :active="item.SESSION_STATUS == 'A'"
            :user-active="activeOf(item.USER_NAME)"
            :can-revoke="canRevoke"
            @tokens="tokenDialog.show(item, nameOf(item))"
            @revoke="revokeDialog.show({ kind: 'one', session: item, name: nameOf(item) })"
            @revoke-user="revokeDialog.show({ kind: 'user', userName: item.USER_NAME, name: nameOf(item), count: activeOf(item.USER_NAME) })"
          />
        </template>

        <template #no-data>
          <div class="ss-empty">
            <Icon name="material-symbols:devices-off-outline-rounded" size="2.5rem" class="ss-empty__icon" />
            <p class="ss-empty__title">{{ dataList.length == 0 ? $t("noSessions") : $t("noSessionFound") }}</p>
            <v-btn
              v-if="dataList.length > 0"
              variant="outlined"
              rounded="lg"
              class="text-none mt-3 ss-neutral"
              @click="clearFilters"
            >
              {{ $t("clearFilter") }}
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>
  </div>

  <project-session-revoke-dialog v-if="item" ref="revokeDialog" :project-id="item.PRO_ID" @done="onLoad" />
  <project-session-token-dialog v-if="item" ref="tokenDialog" :project-id="item.PRO_ID" />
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
const sessionStore = useSessionStore();

const item = ref<ProjectListModel>();
const dataList = ref<SessionModel[]>([]);
const revokeDialog = ref();
const tokenDialog = ref();

const en = computed(() => locale.value == "en");
const systemName = computed(() =>
  en.value ? item.value?.PRO_NAME_EN || item.value?.PRO_NAME_LA : item.value?.PRO_NAME_LA
);
const backTo = computed(() => (item.value ? "/project/details/" + item.value.PRO_ID : "/project"));
// CSE Community's own sessions are for ADMIN only (like its roles and menus)
const canRevoke = computed(
  () => loginStore.isAdmin || (loginStore.isDev && item.value?.PRO_ID != nuxtApp.$env.projectID)
);

const nameOf = (s: SessionModel) => (en.value ? s.FULL_NAME_EN || s.FULL_NAME_LA : s.FULL_NAME_LA) || s.USER_NAME;
const roleOf = (s: SessionModel) => (en.value ? s.ROLE_NAME_EN || s.ROLE_NAME_LA : s.ROLE_NAME_LA);

// ---- Filters: search and status here, the period at the API ----
const txtSearch = ref<string>(route.query.user ? String(route.query.user) : "");
const page = ref(1);
const days = ref(30);
const dayItems = computed(() => [7, 30, 90].map((n) => ({ value: n, title: t("lastNDays", { n }) })));
// "O" = online now: ONLINE from the API (a recent heartbeat, or a recent login / refresh)
const filterStatus = ref<"all" | "O" | SessionStatus>(
  ["A", "R", "E", "O"].includes(route.query.status) ? route.query.status : "all"
);

const searched = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  if (!q) return dataList.value;
  return dataList.value.filter((s) =>
    [s.USER_NAME, s.FULL_NAME_LA, s.FULL_NAME_EN, s.IP_ADDRESS].some((v) => (v ?? "").toLowerCase().includes(q))
  );
});
// The real counts from the API (the list stops at its limit); counted here as a fallback
const total = ref<SessionTotal | null>(null);
const counts = computed(() => {
  const t = total.value;
  return t ? { all: t.A + t.R + t.E, A: t.A, R: t.R, E: t.E } : countByStatus(dataList.value);
});
// People online now in this system (null = the API could not tell)
const onlineUsers = computed(() => total.value?.ONLINE_USERS ?? null);
// The API stopped at its limit: there are more rows than shown
const truncated = computed(() => !!total.value && dataList.value.length >= total.value.LIMIT);

// A system with more sessions than the limit: the status and an employee ID go to the API,
// so those filters reach the rows that were not loaded
const serverMode = ref(false);
const idSearch = computed(() => {
  const q = (txtSearch.value ?? "").trim();
  return /^[a-z]{2,}\d+$/i.test(q) ? q.toUpperCase() : "";
});
let searchTimer: ReturnType<typeof setTimeout> | undefined;
watch([filterStatus, idSearch], () => {
  if (!serverMode.value) return;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(onLoad, 350);
});
onBeforeUnmount(() => clearTimeout(searchTimer));
const statusChips = computed(() => {
  // While searching, the chips count what the search found among the rows loaded
  const searching = !!(txtSearch.value ?? "").trim();
  const n = searching ? countByStatus(searched.value) : counts.value;
  const online = searching
    ? searched.value.filter((s) => s.ONLINE).length
    : (total.value?.ONLINE_SESSIONS ?? null);
  return [
    { value: "all", title: t("all"), n: n.all },
    ...(online == null ? [] : [{ value: "O", title: t("onlineNow"), n: online }]),
    { value: "A", title: t("sessionStatus.A"), n: n.A },
    { value: "R", title: t("sessionStatus.R"), n: n.R },
    { value: "E", title: t("sessionStatus.E"), n: n.E },
  ];
});
const filteredList = computed(() => {
  const f = filterStatus.value;
  if (f == "all") return searched.value;
  if (f == "O") return searched.value.filter((s) => s.ONLINE);
  return searched.value.filter((s) => s.SESSION_STATUS == f);
});
watch([txtSearch, filterStatus], () => (page.value = 1));
// Opened with ?user= or ?status=: drop them once the filter changes, so a reload doesn't filter again
watch([txtSearch, filterStatus], ([q, st]) => {
  const { user, status, ...query } = route.query;
  if ((user && user !== q) || (status && status !== st)) navigateTo({ query }, { replace: true });
});
watch(days, () => onLoad());
const clearFilters = () => {
  txtSearch.value = "";
  filterStatus.value = "all";
};

const headers = computed<any[]>(() =>
  mobile.value
    ? [
        { title: t("user"), key: "USER_NAME" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 48 },
      ]
    : [
        { title: t("user"), key: "USER_NAME", align: "start" },
        { title: t("role"), key: "ROLE_NAME_LA", align: "start" },
        { title: t("ipAndDevice"), key: "IP_ADDRESS", align: "start" },
        { title: t("sessionStarted"), key: "CREATED_AT", align: "start", sortRaw: byTime("CREATED_AT") },
        { title: t("lastRefresh"), key: "LAST_REFRESH_AT", align: "start", sortRaw: byTime("LAST_REFRESH_AT") },
        { title: t("expires"), key: "EXPIRE_AT", align: "start", sortRaw: byTime("EXPIRE_AT") },
        { title: t("status"), key: "SESSION_STATUS", align: "start" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 56 },
      ]
);
const byTime = (key: "CREATED_AT" | "LAST_REFRESH_AT" | "EXPIRE_AT") => (a: SessionModel, b: SessionModel) =>
  loginTime(a[key]) - loginTime(b[key]);

// Active sessions of one person, for "end all of this person's"
const activeOf = (userName: string) =>
  dataList.value.filter((x) => x.USER_NAME == userName && x.SESSION_STATUS == "A").length;

// ---- Load ----
onMounted(async () => {
  if (!loginStore.isAdmin && !loginStore.isDev) {
    nuxtApp.$openAlert("E", t("noPermission")).then(() => nuxtApp.$router.push("/project"));
    return;
  }
  nuxtApp.$openLoading();
  if (projectStore.getProjectList.length <= 0) {
    await projectStore.acGetProjectList({ status: "", type: "" });
  }
  item.value = projectStore.getProjectList.find((el) => el.PRO_ID == route.params.id);
  nuxtApp.$closeLoading();
  if (!item.value) {
    nuxtApp.$openAlert("E", t("noProjectInfo")).then(() => nuxtApp.$router.push("/project"));
    return;
  }
  await onLoad();
});

const onLoad = async () => {
  if (!item.value) return;
  nuxtApp.$openLoading();
  const f = filterStatus.value;
  const status = serverMode.value && f != "all" ? (f == "O" ? "A" : f) : "";
  const userName = serverMode.value ? idSearch.value : "";
  const result: ResponseModel = await sessionStore.acGetSessionList({
    project_id: item.value.PRO_ID,
    days: days.value,
    status,
    user_name: userName,
  });
  nuxtApp.$closeLoading();
  if (result.ERROR_CODE != "00") {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    return;
  }
  dataList.value = sessionStore.sessionList;
  total.value = sessionStore.sessionTotal;
  // First time the whole list did not fit: load again with the filters already chosen
  if (!serverMode.value && truncated.value) {
    serverMode.value = true;
    if (filterStatus.value != "all" || idSearch.value) await onLoad();
  }
};
</script>

<style scoped>
.ss-page__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  color: var(--color-text-subtle);
  text-decoration: none;
}
.ss-page__back:hover {
  color: var(--color-primary);
}
.ss-page__back:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 2px;
}

.ss-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}
.ss-head__icon {
  display: grid;
  place-items: center;
  flex: 0 0 48px;
  height: 48px;
  border-radius: 10px;
  background: rgb(var(--v-theme-primary), 0.1);
  color: var(--color-primary);
}
.ss-head__text {
  min-width: 0;
}
.ss-head__title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 12px;
}
.ss-head__title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.ss-head__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  padding: 1px 7px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface);
  color: var(--color-text-strong);
}
.ss-device {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.ss-head__online {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: 10px;
  font-weight: 600;
  color: rgb(var(--v-theme-success));
}
.ss-head__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgb(var(--v-theme-success));
  box-shadow: 0 0 0 3px rgb(var(--v-theme-success), 0.18);
}
.ss-head__sub {
  color: var(--color-text-subtle);
}
.ss-head__actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
  flex-shrink: 0;
}
.ss-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.ss-danger {
  border-color: rgb(var(--v-theme-error), 0.5);
  color: rgb(var(--v-theme-error));
}

.ss-table {
  border: 1px solid var(--color-line);
  overflow: hidden;
}
.ss-table__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.ss-table__search {
  flex: 1 1 280px;
  max-width: 360px;
}
.ss-table__filter {
  flex: 0 1 180px;
  min-width: 150px;
}
.ss-table__note {
  width: 100%;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.ss-table__more {
  display: block;
  margin-top: 2px;
  color: var(--color-text-strong);
  font-weight: 600;
}
.ss-muted {
  color: var(--color-text-subtle);
}
.ss-chips :deep(.v-slide-group__content) {
  gap: 6px;
}
.ss-chip {
  margin: 0 !important;
  border-color: var(--color-line-strong) !important;
  border-radius: 8px !important;
  color: var(--color-text-strong) !important;
}
.ss-chip--on {
  border-color: var(--color-primary) !important;
  background: color-mix(in srgb, var(--color-primary) 8%, transparent) !important;
  color: var(--color-primary-dark) !important;
  font-weight: 600;
}
.ss-chip__n {
  margin-left: 6px;
  font-variant-numeric: tabular-nums;
  opacity: 0.75;
}

/* Quiet table: overrides the global .v-table styles in vuetify.css */
.ss-table__grid {
  color: var(--color-text-strong) !important;
  font-size: var(--font-size-root) !important;
}
.ss-table__grid :deep(thead) {
  background-color: transparent !important;
}
.ss-table__grid :deep(thead th) {
  background-color: var(--color-surface-page) !important;
  color: var(--color-text-subtle) !important;
  font-size: var(--font-size-small);
  font-weight: 600 !important;
  border-bottom: 1px solid var(--color-line) !important;
  white-space: nowrap;
  word-break: normal;
}
.ss-table__grid :deep(tbody tr) {
  background-color: transparent !important;
}
.ss-table__grid :deep(tbody tr:hover) {
  background-color: var(--color-surface-page) !important;
}
.ss-table__grid :deep(tbody td) {
  border-bottom: 1px solid var(--color-line) !important;
  height: 64px !important;
}
.ss-table__grid :deep(.v-data-table-footer) {
  border-top: 0;
  background-color: transparent;
  color: var(--color-text-subtle);
  font-size: var(--font-size-small);
}

.ss-user {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.ss-name {
  display: block;
  font-weight: 600;
  color: var(--color-text-strong);
}
.ss-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
  white-space: nowrap;
}
.ss-user .ss-name {
  white-space: nowrap;
}
.ss-code--strong {
  color: var(--color-text-strong);
}
.ss-date {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.ss-row-mobile td {
  padding-top: 10px !important;
  padding-bottom: 10px !important;
  height: auto !important;
}
.ss-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  margin-top: 4px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.ss-meta .ss-code {
  font-size: var(--font-size-small);
}
.ss-row-mobile__action {
  width: 48px;
}

.ss-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
}
.ss-empty__icon {
  color: var(--color-line-strong);
  margin-bottom: 8px;
}
.ss-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}

@media (max-width: 599px) {
  .ss-head {
    flex-wrap: wrap;
  }
  .ss-head__title {
    font-size: 20px;
  }
  .ss-head__actions {
    width: 100%;
    margin-left: 0;
  }
  .ss-head__actions > * {
    flex: 1;
  }
  .ss-table__toolbar {
    padding: 12px;
  }
  .ss-table__search,
  .ss-table__filter {
    flex: 1 1 100%;
    max-width: none;
  }
}
</style>

