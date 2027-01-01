<template>
  <!-- Who can use the system: totals, users per role, and things worth a look. Admin and dev only. -->
  <project-detail-section :title="$t('accessSummary')" :hint="lastActive">
    <template #action>
      <v-progress-circular v-if="loading" indeterminate size="18" width="2" color="primary" />
    </template>

    <div class="ax-stats">
      <nuxt-link v-for="s in stats" :key="s.key" :to="s.to" class="ax-stat">
        <span class="ax-stat__n" :class="{ 'ax-stat__n--online': s.key == 'online' && s.n != '—' }">
          <span v-if="s.key == 'online' && Number(s.n) > 0" class="ax-dot" aria-hidden="true" />
          {{ loading ? "—" : s.n }}
        </span>
        <span class="ax-stat__label">{{ s.label }}</span>
      </nuxt-link>
    </div>

    <div class="ax-body">
      <div class="ax-roles">
        <h3 class="ax-label">{{ $t("usersByRole") }}</h3>
        <p v-if="!loading && roles.length == 0" class="ax-muted">{{ $t("noRoleYet") }}</p>
        <ul v-else class="ax-bars">
          <li v-for="r in roleRows" :key="r.role.ROLE_ID">
            <nuxt-link :to="{ path: '/project/user/' + props.projectId, query: { role: r.role.ROLE_ID } }" class="ax-bar">
              <span class="ax-bar__name">
                {{ roleNameOf(r.role) }}
                <span v-if="r.role.IS_DEFAULT == 1" class="ax-default">{{ $t("defaultBadge") }}</span>
              </span>
              <span class="ax-bar__track" aria-hidden="true">
                <span class="ax-bar__fill" :style="{ width: r.pct + '%' }" />
              </span>
              <span class="ax-bar__n">{{ r.n }}</span>
            </nuxt-link>
          </li>
        </ul>
      </div>

      <div class="ax-checks">
        <h3 class="ax-label">{{ $t("worthALook") }}</h3>
        <p v-if="!loading && checks.length == 0" class="ax-ok">
          <Icon name="material-symbols:check-circle-outline-rounded" size="1.1rem" />
          {{ $t("nothingToCheck") }}
        </p>
        <ul v-else class="ax-check-list">
          <li v-for="c in checks" :key="c.key">
            <nuxt-link :to="c.to" class="ax-check">
              <Icon :name="c.icon" size="1.1rem" class="ax-check__icon" />
              <span>{{ c.text }}</span>
              <Icon name="material-symbols:chevron-right-rounded" size="1.1rem" class="ml-auto ax-muted no-print" />
            </nuxt-link>
          </li>
        </ul>
      </div>
    </div>
  </project-detail-section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

// stats: this system's row from /project/stats; null while loading or when it could not be read
const props = defineProps<{ projectId: string; stats?: ProjectStatsModel | null }>();
const emit = defineEmits<{ count: [number] }>();

const { t, locale } = useI18n();
const roleStore = useRoleStore();
const menuStore = useMenuStore();

const loading = ref(true);
const roles = ref<RoleModel[]>([]);
const users = ref<UserRoleModel[]>([]);

const roleNameOf = (r: RoleModel) => (locale.value == "en" ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA);
const base = computed(() => ({
  user: "/project/user/" + props.projectId,
  role: "/project/role/" + props.projectId,
  menu: "/project/menu/" + props.projectId,
  session: "/project/session/" + props.projectId,
}));

const pageCount = computed(() => menuStore.getAllMenuList.filter((m) => m.TYPE != "M").length);
const personalPeople = computed(
  () => new Set(menuStore.userMenuList.map((m: any) => String(m.USER_NAME ?? "").toUpperCase()).filter(Boolean)).size
);
const stats = computed(() => [
  { key: "users", n: users.value.length, label: t("usersColumn"), to: base.value.user },
  { key: "roles", n: roles.value.length, label: t("rolesColumn"), to: base.value.role },
  { key: "menus", n: pageCount.value, label: t("menu"), to: base.value.menu },
  { key: "personal", n: personalPeople.value, label: t("personalMenuPeople"), to: { path: base.value.menu, query: { tab: "people" } } },
  { key: "sessions", n: props.stats ? props.stats.ACTIVE_SESSIONS : "—", label: t("activeSessions"), to: base.value.session },
  { key: "online", n: props.stats?.ONLINE_USERS ?? "—", label: t("onlinePeople"), to: { path: base.value.session, query: { status: "O" } } },
]);
const lastActive = computed(() =>
  props.stats?.LAST_ACTIVE_AT ? t("lastActiveAt", { at: props.stats.LAST_ACTIVE_AT.slice(0, 16) }) : undefined
);

// Users per role, largest share of the longest bar
const roleRows = computed(() => {
  const n = new Map<string, number>();
  for (const u of users.value) n.set(String(u.ROLE_ID), (n.get(String(u.ROLE_ID)) ?? 0) + 1);
  const max = Math.max(1, ...n.values());
  return [...roles.value]
    .sort((a, b) => (Number(a.ROLE_ORDER) || 0) - (Number(b.ROLE_ORDER) || 0))
    .map((role) => {
      const c = n.get(String(role.ROLE_ID)) ?? 0;
      return { role, n: c, pct: Math.round((c / max) * 100) };
    });
});

// Only the checks that find something
const checks = computed(() => {
  if (loading.value) return [];
  const never = users.value.filter((u) => matchesStatus(u, "never")).length;
  const noDevice = users.value.filter((u) => matchesStatus(u, "noDevice")).length;
  const withMenus = new Set(menuStore.roleMenuList.map((x) => String(x.ROLE_ID)));
  const bare = roles.value.filter((r) => !withMenus.has(String(r.ROLE_ID))).length;
  const out: { key: string; icon: string; text: string; to: any }[] = [];
  if (never)
    out.push({ key: "never", icon: "material-symbols:person-off-outline-rounded", text: t("checkNeverLoggedIn", { n: never }, never), to: { path: base.value.user, query: { status: "never" } } });
  if (noDevice)
    out.push({ key: "noDevice", icon: "material-symbols:mobile-off-outline-rounded", text: t("checkNoDevice", { n: noDevice }, noDevice), to: { path: base.value.user, query: { status: "noDevice" } } });
  if (bare)
    out.push({ key: "bare", icon: "material-symbols:shield-outline-rounded", text: t("checkRolesNoMenu", { n: bare }, bare), to: base.value.role });
  return out;
});

onMounted(async () => {
  const id = props.projectId;
  await Promise.all([
    roleStore.acGetRoleList({ project_id: id }),
    roleStore.acGetRoleDetailList({ project_id: id, role_id: "" }),
    menuStore.acGetRoleMenuList({ project_id: id, role_id: "" }),
    menuStore.acGetAllMenuList({ project_id: id }),
    menuStore.acGetUserMenuList({ project_id: id, user_name: "" }),
  ]);
  roles.value = roleStore.getRoleList;
  users.value = roleStore.getUserRoleList;
  loading.value = false;
  emit("count", users.value.length);
});
</script>

<style scoped>
/* 1px gaps over the line colour draw the dividers, whatever the number of tiles */
.ax-stats {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 1px;
  background: var(--color-line);
  border-bottom: 1px solid var(--color-line);
}
.ax-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px 18px;
  background: var(--color-surface);
  color: inherit;
  text-decoration: none;
}
.ax-stat:hover {
  background: var(--color-surface-page);
}
.ax-stat:hover .ax-stat__label {
  color: var(--color-primary);
}
.ax-stat:focus-visible,
.ax-bar:focus-visible,
.ax-check:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
}
.ax-stat__n {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-strong);
}
.ax-stat__n--online {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: rgb(var(--v-theme-success));
}
.ax-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgb(var(--v-theme-success));
  box-shadow: 0 0 0 3px rgb(var(--v-theme-success), 0.18);
}
.ax-stat__label {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.ax-body {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
}
.ax-roles,
.ax-checks {
  padding: 16px 18px;
  min-width: 0;
}
.ax-roles {
  border-right: 1px solid var(--color-line);
}
.ax-label {
  margin-bottom: 10px;
  font-size: var(--font-size-small);
  font-weight: 600;
  color: var(--color-text-subtle);
}
.ax-muted {
  color: var(--color-text-subtle);
}
.ax-bars,
.ax-check-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ax-bar {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr) 36px;
  align-items: center;
  gap: 12px;
  padding: 6px 8px;
  margin: 0 -8px;
  border-radius: 8px;
  color: var(--color-text-strong);
  text-decoration: none;
}
.ax-bar:hover {
  background: var(--color-surface-page);
}
.ax-bar__name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ax-default {
  padding: 0 6px;
  border-radius: 6px;
  background: rgb(var(--v-theme-primary), 0.08);
  color: var(--color-primary-dark);
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
}
.ax-bar__track {
  height: 8px;
  border-radius: 4px;
  background: var(--color-surface-page);
  overflow: hidden;
}
.ax-bar__fill {
  display: block;
  height: 100%;
  min-width: 2px;
  border-radius: 4px;
  background: var(--color-primary);
}
.ax-bar__n {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.ax-ok {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text-subtle);
}
.ax-ok :deep(svg) {
  color: rgb(var(--v-theme-success));
}
.ax-check {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  margin: 0 -8px;
  border-radius: 8px;
  color: var(--color-text-strong);
  text-decoration: none;
}
.ax-check:hover {
  background: var(--color-surface-page);
}
.ax-check__icon {
  color: rgb(var(--v-theme-warning));
  flex-shrink: 0;
}

@media (max-width: 959px) {
  .ax-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .ax-stat:last-child:nth-child(odd) {
    grid-column: span 2;
  }
  .ax-body {
    grid-template-columns: minmax(0, 1fr);
  }
  .ax-roles {
    border-right: 0;
    border-bottom: 1px solid var(--color-line);
  }
}
</style>
