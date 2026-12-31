<template>
  <!-- One user of a system, in a side sheet: work, access and device, personal menus, recent activity -->
  <v-dialog
    :model-value="!!props.user"
    content-class="ud-sheet"
    transition="slide-x-reverse-transition"
    :fullscreen="phone"
    scrollable
    @update:model-value="(v: boolean) => !v && emit('close')"
  >
    <v-card v-if="props.user" class="ud" rounded="0">
      <header class="ud__head">
        <h2 class="ud__head-title">{{ $t("userDetails") }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="emit('close')">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>

      <v-card-text class="ud__body">
        <div class="ud__person">
          <base-avatar :picture="u.PICTURE" size="56" />
          <div class="ud__person-text">
            <p class="ud__name">{{ personOf(u) }}</p>
            <p class="ud__code">{{ u.USER_NAME }}</p>
          </div>
        </div>

        <section class="ud__section">
          <h3 class="ud__label">{{ $t("workPlace") }}</h3>
          <dl class="ud__facts">
            <dt>{{ $t("position") }}</dt>
            <dd>{{ pick(u.POS_NAME, u.POS_NAME_EN) || "—" }}</dd>
            <dt>{{ $t("team") }}</dt>
            <dd>{{ u.TEAM_NAME || "—" }}</dd>
            <dt>{{ $t("section") }}</dt>
            <dd>{{ pick(u.SEC_NAME, u.SEC_NAME_EN) || "—" }}</dd>
            <dt>{{ $t("branch") }}</dt>
            <dd>{{ pick(u.BR_NAME, u.BR_NAME_EN) || "—" }}</dd>
          </dl>
        </section>

        <section class="ud__section">
          <h3 class="ud__label">{{ $t("accessAndDevice") }}</h3>
          <dl class="ud__facts">
            <dt>{{ $t("role") }}</dt>
            <dd>
              <button type="button" class="ud__role" @click="emit('changeRole')">
                {{ pick(u.ROLE_NAME_LA, u.ROLE_NAME_EN) }}
                <Icon name="material-symbols:edit-outline-rounded" size="0.95rem" />
              </button>
            </dd>
            <dt>{{ $t("lastLogin") }}</dt>
            <dd>{{ u.LAST_LOGIN || $t("neverLoggedIn") }}</dd>
            <dt>{{ $t("device") }}</dt>
            <dd>{{ u.DEVICE_CODE ? u.OS_SYSTEM || "—" : $t("noDevice") }}</dd>
            <template v-if="u.DEVICE_CODE">
              <dt>{{ $t("appVersion") }}</dt>
              <dd class="ud__mono">{{ u.VERSION || "—" }}</dd>
            </template>
            <template v-if="u.LAST_RESET_CODE">
              <dt>{{ $t("lastDeviceReset") }}</dt>
              <dd>
                {{ u.LAST_RESET_CODE }}
                <span class="ud__sub">{{ u.USER_RESET || "—" }} · {{ $t("timesCount", { n: u.RESETED_COUNT ?? 0 }) }}</span>
              </dd>
            </template>
          </dl>
        </section>

        <section class="ud__section">
          <h3 class="ud__label">{{ $t("personalMenus") }}</h3>
          <p v-if="loading" class="ud__muted">…</p>
          <p v-else-if="menus.length == 0" class="ud__muted">{{ $t("noPersonalMenus") }}</p>
          <ul v-else class="ud__menus">
            <li v-for="m in menus" :key="m.MENU_ID" class="ud__menu">
              <menu-icon :item="m" small />
              <span>{{ pick(m.MENU_NAME_LA, m.MENU_NAME_EN) }}</span>
            </li>
          </ul>
          <nuxt-link :to="previewLink" class="ud__link">
            {{ $t("viewEffectiveMenus") }}
            <Icon name="material-symbols:arrow-forward-rounded" size="1rem" />
          </nuxt-link>
        </section>

        <section v-if="canSeeSessions" class="ud__section">
          <h3 class="ud__label">{{ $t("activeSessions") }}</h3>
          <p v-if="loading" class="ud__muted">…</p>
          <p v-else-if="sessionsFailed" class="ud__muted">{{ sessionsFailed }}</p>
          <p v-else-if="sessions.length == 0" class="ud__muted">{{ $t("noActiveSessions") }}</p>
          <ul v-else class="ud__log">
            <li v-for="s in sessions" :key="s.SESSION_ID" class="ud__log-row">
              <span class="ud__log-type">{{ $t("sessionStarted") }} {{ s.CREATED_AT }}</span>
              <span class="ud__sub">
                <span class="ud__mono">{{ s.IP_ADDRESS || "—" }}</span>
                · {{ $t("lastRefresh") }} {{ s.LAST_REFRESH_AT || "—" }}
              </span>
            </li>
          </ul>
          <div class="ud__row-links">
            <nuxt-link :to="sessionsLink" class="ud__link">
              {{ $t("seeAllSessions") }}
              <Icon name="material-symbols:arrow-forward-rounded" size="1rem" />
            </nuxt-link>
            <v-btn
              v-if="props.canRevoke && sessions.length > 0"
              variant="outlined"
              rounded="lg"
              size="small"
              class="text-none ud__danger"
              @click="emit('revokeSessions', sessions.length)"
            >
              <Icon name="material-symbols:logout-rounded" size="1rem" class="mr-1" />
              {{ $t("logOutEverywhere") }}
            </v-btn>
          </div>
        </section>

        <section class="ud__section">
          <h3 class="ud__label">{{ $t("recentActivity") }}</h3>
          <p v-if="loading" class="ud__muted">…</p>
          <p v-else-if="log.length == 0" class="ud__muted">{{ $t("noRecentActivity") }}</p>
          <ul v-else class="ud__log">
            <li v-for="r in log" :key="r.ID" class="ud__log-row">
              <span :class="['ud__log-type', { 'ud__log-type--failed': r.ACTION_STATUS == 'F' }]">{{ typeName(r.ACTION_TYPE) }}</span>
              <span class="ud__sub">{{ r.ACTION_AT }} · {{ r.ACTION_BY || "—" }}</span>
            </li>
          </ul>
          <button type="button" class="ud__link" @click="emit('history')">
            {{ $t("seeAllHistory") }}
            <Icon name="material-symbols:arrow-forward-rounded" size="1rem" />
          </button>
        </section>
      </v-card-text>

      <footer class="ud__foot">
        <v-btn
          v-if="props.isAdmin"
          variant="outlined"
          rounded="lg"
          class="text-none ud__neutral"
          :disabled="!u.DEVICE_CODE"
          @click="emit('resetDevice')"
        >
          {{ $t("resetDevice") }}
        </v-btn>
        <v-btn variant="text" color="error" rounded="lg" class="text-none" @click="emit('remove')">
          {{ $t("removeFromSystem") }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const props = defineProps<{ user: UserRoleModel | null; projectId: string; isAdmin: boolean; canRevoke?: boolean }>();
const emit = defineEmits<{ close: []; changeRole: []; resetDevice: []; remove: []; history: []; revokeSessions: [count: number] }>();

const { t, te, locale } = useI18n();
const { xs: phone } = useDisplay();
const menuStore = useMenuStore();
const userStore = useUserStore();
const loginStore = useLoginStore();
// The session list is for ADMIN and DEV (as at the API)
const canSeeSessions = computed(() => loginStore.isAdmin || loginStore.isDev);

const u = computed(() => props.user!);
const en = computed(() => locale.value == "en");
const pick = (la?: string | null, enText?: string | null) => (en.value ? enText || la : la) ?? "";
const personOf = (x: UserRoleModel) => pick(x.FULL_NAME_LA, x.FULL_NAME_EN) || x.USER_NAME;
const typeKey = (type: string) => "actionTypes." + String(type ?? "").trim().toUpperCase().replace(/\s+/g, "_");
const typeName = (type: string) => (te(typeKey(type)) ? t(typeKey(type)) : type);
const previewLink = computed(() => ({
  path: "/project/menu/" + props.projectId,
  query: { tab: "preview", user: props.user?.USER_NAME },
}));

const sessionsLink = computed(() => ({
  path: "/project/session/" + props.projectId,
  query: { user: props.user?.USER_NAME },
}));

const loading = ref(false);
const menus = ref<MenuModel[]>([]);
const sessions = ref<SessionModel[]>([]);
const sessionsFailed = ref("");

// Sessions in use now; also called after they were ended
const loadSessions = async (name: string) => {
  if (!canSeeSessions.value) return;
  const result: ResponseModel = await sessionService.list({ project_id: props.projectId, user_name: name, status: "A" });
  if (props.user?.USER_NAME != name) return;
  sessionsFailed.value = result.ERROR_CODE == "00" ? "" : result.ERROR_CODE + ": " + result.ERROR_DESC;
  sessions.value = result.ERROR_CODE == "00" ? dataOf(result) : [];
};
defineExpose({ reloadSessions: () => props.user && loadSessions(props.user.USER_NAME) });
const log = ref<UserActionLogModel[]>([]);

// Personal menus (pages, not group headings) and the last 5 actions of the last 30 days
watch(
  () => props.user?.USER_NAME,
  async (name) => {
    menus.value = [];
    log.value = [];
    sessions.value = [];
    sessionsFailed.value = "";
    loading.value = false;
    if (!name) return;
    loading.value = true;
    await Promise.all([
      menuStore.acGetUserMenuList({ project_id: props.projectId, user_name: name }),
      userStore.acGetActionLog({ project_id: props.projectId, user_name: name, days: 30 }),
      loadSessions(name),
    ]);
    if (props.user?.USER_NAME != name) return; // another user was opened meanwhile
    menus.value = menuStore.userMenuList.filter((m) => m.TYPE != "M" && String((m as any).USER_NAME ?? name).toUpperCase() == name.toUpperCase());
    log.value = userStore.actionLogList.slice(0, 5);
    loading.value = false;
  },
  { immediate: true }
);
</script>

<style>
/* The dialog content sits at the right edge, full height, like a side sheet (teleported, so not scoped) */
.v-overlay__content.ud-sheet {
  position: fixed;
  top: 0;
  right: 0;
  height: 100%;
  max-height: 100% !important;
  width: 440px;
  max-width: 100% !important;
  margin: 0 !important;
}
</style>

<style scoped>
.ud {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.ud__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 12px 12px 24px;
  border-bottom: 1px solid var(--color-line);
}
.ud__head-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.ud__body {
  flex: 1;
  padding: 20px 24px !important;
}
.ud__person {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
}
.ud__person-text {
  min-width: 0;
}
.ud__name {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.ud__code,
.ud__mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.ud__section {
  padding: 16px 0;
  border-top: 1px solid var(--color-line);
}
.ud__label {
  margin-bottom: 10px;
  font-size: var(--font-size-small);
  font-weight: 600;
  color: var(--color-text-subtle);
}
.ud__facts {
  display: grid;
  grid-template-columns: 128px minmax(0, 1fr);
  gap: 8px 12px;
}
.ud__facts dt {
  color: var(--color-text-subtle);
}
.ud__facts dd {
  color: var(--color-text-strong);
  overflow-wrap: anywhere;
}
.ud__sub {
  display: block;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.ud__role {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 1px 8px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface-page);
  color: var(--color-text-strong);
  font-weight: 600;
}
.ud__role:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.ud__role:focus-visible,
.ud__link:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
.ud__muted {
  color: var(--color-text-subtle);
}
.ud__menus,
.ud__log {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ud__menu {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-strong);
}
.ud__log-type {
  color: var(--color-text-strong);
}
.ud__log-type--failed {
  color: rgb(var(--v-theme-error));
}
.ud__link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 12px;
  color: var(--color-primary);
  font-weight: 600;
  text-decoration: none;
}
.ud__link:hover {
  text-decoration: underline;
  text-underline-offset: 2px;
}
.ud__row-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}
.ud__danger {
  margin-top: 12px;
  border-color: rgb(var(--v-theme-error), 0.5);
  color: rgb(var(--v-theme-error));
}
.ud__foot {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--color-line);
}
.ud__neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
@media (max-width: 599px) {
  .ud__head {
    padding-left: 16px;
  }
  .ud__body {
    padding: 16px !important;
  }
  .ud__facts {
    grid-template-columns: 112px minmax(0, 1fr);
  }
}
</style>
