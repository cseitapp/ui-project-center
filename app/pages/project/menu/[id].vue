<template>
  <div class="menus-page">
    <nuxt-link :to="backTo" class="menus-page__back">
      <Icon name="material-symbols:arrow-back-rounded" size="1.1rem" />
      {{ systemName || $t("backToList") }}
    </nuxt-link>

    <header class="menus-head">
      <span class="menus-head__icon">
        <Icon :name="item?.PRO_ICON || 'gg:website'" size="1.6rem" />
      </span>
      <div class="menus-head__text">
        <div class="menus-head__title-row">
          <h1 class="menus-head__title">{{ $t("menuSettings") }}</h1>
          <span v-if="item" class="menus-head__code">{{ item.PRO_ID }}</span>
        </div>
        <p class="menus-head__sub">
          {{ $t("groupCount", { n: mainCount }, mainCount) }} ·
          {{ $t("menuCount", { n: pageCount }, pageCount) }} ·
          {{ $t("roleCount", { n: roles.length }, roles.length) }}
        </p>
      </div>
      <div class="menus-head__actions">
        <v-btn
          v-if="tab == 'all'"
          color="primary"
          variant="flat"
          rounded="lg"
          height="40"
          class="text-none"
          @click="menuForm.openNew()"
        >
          <Icon name="material-symbols:add-rounded" size="1.25rem" class="mr-1 menus-head__btn-icon" />
          {{ $t("addMenu") }}
        </v-btn>
        <v-btn
          v-else-if="tab == 'people'"
          color="primary"
          variant="flat"
          rounded="lg"
          height="40"
          class="text-none"
          @click="roleMenuDialog.showUser(null)"
        >
          <Icon name="material-symbols:add-rounded" size="1.25rem" class="mr-1 menus-head__btn-icon" />
          {{ $t("addPersonalMenu") }}
        </v-btn>
        <v-btn
          v-else-if="activeRole"
          color="primary"
          variant="flat"
          rounded="lg"
          height="40"
          class="text-none"
          @click="roleMenuDialog.show(activeRole)"
        >
          <Icon name="material-symbols:add-rounded" size="1.25rem" class="mr-1 menus-head__btn-icon" />
          {{ $t("addMenuToRole") }}
        </v-btn>
      </div>
    </header>

    <v-tabs v-model="tab" color="primary" density="comfortable" class="menus-tabs" :grow="phone">
      <v-tab value="all" class="text-none">
        {{ $t("allMenus") }}
        <span class="menus-tabs__count">{{ pageCount }}</span>
      </v-tab>
      <v-tab value="roles" class="text-none">
        {{ $t("accessRights") }}
        <span class="menus-tabs__count">{{ roles.length }}</span>
      </v-tab>
      <v-tab value="people" class="text-none">
        {{ $t("personalMenus") }}
        <span class="menus-tabs__count">{{ people.length }}</span>
      </v-tab>
    </v-tabs>

    <div role="tabpanel" :aria-label="tab == 'all' ? $t('allMenus') : tab == 'roles' ? $t('accessRights') : $t('personalMenus')">
    <!-- All menus, grouped under their main menu -->
    <v-card v-if="tab == 'all'" class="menus-card" rounded="lg" elevation="0">
      <div class="menus-card__toolbar">
        <v-text-field
          v-model="txtSearch"
          class="menus-card__search"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
          :placeholder="$t('searchMenuHint')"
          :aria-label="$t('Search')"
        >
          <template #prepend-inner>
            <Icon name="material-symbols:search-rounded" size="1.25rem" class="menus-muted" />
          </template>
        </v-text-field>
      </div>

      <div v-if="groups.length" class="menus-table-wrap">
        <table class="menus-table">
          <thead>
            <tr>
              <th scope="col">{{ $t("menu") }}</th>
              <th scope="col" class="col-path">{{ $t("menuPath") }}</th>
              <th scope="col" class="col-status">{{ $t("status") }}</th>
              <th scope="col" class="col-roles">{{ $t("rolesColumn") }}</th>
              <th scope="col" class="col-order">{{ $t("order") }}</th>
              <th scope="col" class="col-action"><span class="sr-only">{{ $t("moreActions") }}</span></th>
            </tr>
          </thead>
          <tbody v-for="g in groups" :key="g.main.MENU_ID">
            <tr class="menu-group">
              <th scope="rowgroup">
                <div class="menu-group__inner">
                  <menu-icon :item="g.main" />
                  <span class="menu-name">
                    <span class="menu-name__main">
                      {{ nameOf(g.main) }}
                      <span v-if="!isOn(g.main)" class="menu-off">{{ $t("menuOff") }}</span>
                    </span>
                  </span>
                </div>
              </th>
              <td v-if="groupSpan > 1" :colspan="groupSpan - 1" class="menu-group__counts">
                {{ $t("subMenuCount", { n: subsOf(g.main).length }, subsOf(g.main).length) }} ·
                {{ $t("roleCount", { n: roleCount(g.main) }, roleCount(g.main)) }}
              </td>
              <td class="col-action col-action--group">
                <v-btn
                  variant="text"
                  size="small"
                  rounded="lg"
                  class="text-none menu-group__add"
                  :icon="phone ? '' : undefined"
                  :aria-label="$t('addSubMenuTo', { name: nameOf(g.main) })"
                  @click="menuForm.openNew(g.main.MENU_ID)"
                >
                  <Icon name="material-symbols:add-rounded" size="1.1rem" :class="{ 'mr-1': !phone }" />
                  <span v-if="!phone">{{ $t("subMenu") }}</span>
                </v-btn>
                <menu-row-actions
                  :block-reason="blockReason(g.main)"
                  @edit="menuForm.openEdit(g.main)"
                  @delete="onDeleteMenuItem(g.main)"
                />
              </td>
            </tr>
            <tr v-for="m in g.subs" :key="m.MENU_ID" class="menu-row">
              <th scope="row">
                <div class="menu-row__name">
                  <menu-icon :item="m" />
                  <span class="menu-name">
                    <span class="menu-name__main">
                      {{ nameOf(m) }}
                      <span v-if="!isOn(m)" class="menu-off menu-off--phone">{{ $t("menuOff") }}</span>
                    </span>
                    <span class="menu-name__sub">{{ otherNameOf(m) }}</span>
                    <span class="menu-name__path-mobile">{{ m.PATH }}</span>
                  </span>
                </div>
              </th>
              <td class="col-path"><span class="menu-path">{{ m.PATH || "—" }}</span></td>
              <td class="col-status">
                <span class="menu-status" :class="{ 'menu-status--off': !isOn(m) }">
                  <span class="menu-status__dot" aria-hidden="true" />
                  {{ isOn(m) ? $t("menuOn") : $t("menuOff") }}
                </span>
              </td>
              <td class="col-roles"><span class="menu-num">{{ roleCount(m) }}</span></td>
              <td class="col-order"><span class="menu-num menu-num--subtle">{{ m.MENU_ORDER }}</span></td>
              <td class="col-action">
                <menu-row-actions
                  :block-reason="blockReason(m)"
                  @edit="menuForm.openEdit(m)"
                  @delete="onDeleteMenuItem(m)"
                />
              </td>
            </tr>
            <tr v-if="g.subs.length == 0 && !txtSearch" class="menu-row menu-row--empty">
              <td :colspan="groupSpan + 1">{{ $t("noSubMenuYet") }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="menus-empty">
        <Icon name="material-symbols:menu-rounded" size="2.5rem" class="menus-empty__icon" />
        <template v-if="allMenus.length == 0">
          <p class="menus-empty__title">{{ $t("noMenuYet") }}</p>
          <v-btn variant="outlined" rounded="lg" class="text-none mt-3 menus-neutral" @click="menuForm.openNew()">
            {{ $t("addMenu") }}
          </v-btn>
        </template>
        <p v-else class="menus-empty__title">{{ $t("noMenuFound") }}</p>
      </div>
    </v-card>

    <!-- Access rights: pick a role, see and change its menus -->
    <div v-else-if="tab == 'roles'" class="access">
      <div v-if="roles.length == 0" class="menus-card menus-empty">
        <Icon name="material-symbols:shield-person-outline-rounded" size="2.5rem" class="menus-empty__icon" />
        <p class="menus-empty__title">{{ $t("noRoleYet") }}</p>
      </div>
      <template v-else>
        <v-select
          v-if="mobile"
          v-model="roleId"
          class="access__select"
          :items="roleItems"
          :label="$t('selectRole')"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          color="primary"
          hide-details
        />
        <div v-else class="access__roles menus-card" role="group" :aria-label="$t('selectRole')">
          <button
            v-for="r in roles"
            :key="r.ROLE_ID"
            type="button"
            class="access__role"
            :class="{ 'access__role--on': String(r.ROLE_ID) == roleId }"
            :aria-pressed="String(r.ROLE_ID) == roleId ? 'true' : 'false'"
            @click="roleId = String(r.ROLE_ID)"
          >
            <span class="access__role-name">
              <span>{{ roleNameOf(r) }}</span>
              <span class="access__role-code">{{ r.ROLE_CODE }}</span>
            </span>
            <span class="access__role-count">{{ roleMenuPages(r.ROLE_ID) }}</span>
          </button>
        </div>

        <section v-if="activeRole" class="access__menus menus-card">
          <header class="access__head">
            <div>
              <h2 class="access__title">{{ $t("menusOfRole", { name: roleNameOf(activeRole) }) }}</h2>
              <p class="access__sub">
                {{ $t("menuCount", { n: roleMenuPages(activeRole.ROLE_ID) }, roleMenuPages(activeRole.ROLE_ID)) }}
              </p>
            </div>
          </header>

          <div v-if="roleMenus.length == 0" class="menus-empty menus-empty--inline">
            <p class="menus-empty__title">{{ $t("roleHasNoMenu") }}</p>
            <v-btn
              variant="outlined"
              rounded="lg"
              class="text-none mt-3 menus-neutral"
              @click="roleMenuDialog.show(activeRole)"
            >
              {{ $t("addMenuToRole") }}
            </v-btn>
          </div>

          <div v-for="g in groupsOf(roleMenus)" :key="g.main.MENU_ID" class="access__group">
            <div class="access__group-head">
              <menu-icon :item="g.main" small />
              <span class="access__group-name">{{ nameOf(g.main) }}</span>
              <v-btn
                icon=""
                variant="text"
                size="small"
                :aria-label="$t('removeGroupFromRole', { name: nameOf(g.main) })"
                @click="onDeleteMenuRoleItem(g.main.MENU_ID)"
              >
                <Icon name="material-symbols:close-rounded" size="1.1rem" class="menus-muted" />
              </v-btn>
            </div>
            <div v-if="g.subs.length == 0" class="access__row access__row--empty">{{ $t("noSubMenuYet") }}</div>
            <div v-for="m in g.subs" :key="m.MENU_ID" class="access__row">
              <menu-icon :item="m" small />
              <span class="menu-name">
                <span class="menu-name__main">
                  {{ nameOf(m) }}
                  <span v-if="!isOn(m)" class="menu-off">{{ $t("menuOff") }}</span>
                </span>
                <span class="menu-path">{{ m.PATH }}</span>
              </span>
              <v-btn
                icon=""
                variant="text"
                size="small"
                :aria-label="$t('removeMenuFromRole', { name: nameOf(m) })"
                @click="onDeleteMenuRoleItem(m.MENU_ID)"
              >
                <Icon name="material-symbols:close-rounded" size="1.1rem" class="menus-muted" />
              </v-btn>
            </div>
          </div>
        </section>
      </template>
    </div>

    <!-- Personal menus: given to one person on top of their role's menus -->
    <div v-else class="access">
      <div v-if="people.length == 0" class="menus-card menus-empty">
        <Icon name="material-symbols:person-add-outline-rounded" size="2.5rem" class="menus-empty__icon" />
        <p class="menus-empty__title">{{ $t("noPersonalMenuYet") }}</p>
        <p class="menus-empty__hint">{{ $t("personalMenuHint") }}</p>
        <v-btn variant="outlined" rounded="lg" class="text-none mt-3 menus-neutral" @click="roleMenuDialog.showUser(null)">
          {{ $t("addPersonalMenu") }}
        </v-btn>
      </div>
      <template v-else>
        <v-select
          v-if="mobile"
          v-model="userSel"
          class="access__select"
          :items="peopleItems"
          :label="$t('selectUser')"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          color="primary"
          hide-details
        />
        <div v-else class="access__roles menus-card" role="group" :aria-label="$t('selectUser')">
          <button
            v-for="p in people"
            :key="p.USER_NAME"
            type="button"
            class="access__role"
            :class="{ 'access__role--on': p.USER_NAME == userSel }"
            :aria-pressed="p.USER_NAME == userSel ? 'true' : 'false'"
            @click="userSel = p.USER_NAME"
          >
            <span class="access__role-name">
              <span>{{ p.name }}</span>
              <span class="access__role-meta">
                <span class="access__role-code">{{ p.USER_NAME }}</span>
                <span v-if="p.role"> · {{ p.role }}</span>
              </span>
            </span>
            <span class="access__role-count">{{ p.pages }}</span>
          </button>
        </div>

        <section v-if="activePerson" class="access__menus menus-card">
          <header class="access__head">
            <div>
              <h2 class="access__title">{{ $t("menusOfPerson", { name: activePerson.name }) }}</h2>
              <p class="access__sub">
                <template v-if="activePerson.role">{{ $t("roleLabel", { name: activePerson.role }) }} · </template>
                {{ $t("personalMenuCount", { n: activePerson.pages }, activePerson.pages) }}
              </p>
            </div>
            <v-btn
              variant="outlined"
              rounded="lg"
              class="text-none menus-neutral access__head-btn"
              @click="roleMenuDialog.showUser(activePerson.USER_NAME)"
            >
              <Icon name="material-symbols:add-rounded" size="1.1rem" class="mr-1" />
              {{ $t("addMenusShort") }}
            </v-btn>
          </header>

          <div v-for="g in groupsOf(personMenus)" :key="g.main.MENU_ID" class="access__group">
            <div class="access__group-head">
              <menu-icon :item="g.main" small />
              <span class="access__group-name">{{ nameOf(g.main) }}</span>
              <v-btn
                icon=""
                variant="text"
                size="small"
                :aria-label="$t('removeGroupFromPerson', { name: nameOf(g.main) })"
                @click="onDeletePersonalItem(g.main.MENU_ID)"
              >
                <Icon name="material-symbols:close-rounded" size="1.1rem" class="menus-muted" />
              </v-btn>
            </div>
            <div v-if="g.subs.length == 0" class="access__row access__row--empty">{{ $t("noSubMenuYet") }}</div>
            <div v-for="m in g.subs" :key="m.MENU_ID" class="access__row">
              <menu-icon :item="m" small />
              <span class="menu-name">
                <span class="menu-name__main">
                  {{ nameOf(m) }}
                  <span v-if="!isOn(m)" class="menu-off">{{ $t("menuOff") }}</span>
                </span>
                <span class="menu-path">{{ m.PATH }}</span>
              </span>
              <v-btn
                icon=""
                variant="text"
                size="small"
                :aria-label="$t('removeMenuFromPerson', { name: nameOf(m) })"
                @click="onDeletePersonalItem(m.MENU_ID)"
              >
                <Icon name="material-symbols:close-rounded" size="1.1rem" class="menus-muted" />
              </v-btn>
            </div>
          </div>
        </section>
      </template>
    </div>
    </div>
  </div>

  <menu-form-dialog ref="menuForm" :project-id="item?.PRO_ID" @saved="onLoadAllMenu" />
  <menu-role-menu-dialog ref="roleMenuDialog" :project-id="item?.PRO_ID" @saved="onDialogSaved" />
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
const { smAndDown: mobile, xs: phone } = useDisplay();
// Columns left of the action column; CSS hides path and order below 960px, status and roles below 600px
const groupSpan = computed(() => (phone.value ? 1 : mobile.value ? 3 : 5));

const projectStore = useProjectStore();
const roleStore = useRoleStore();
const menuStore = useMenuStore();
const fileStore = useFileStore();

const item = ref<ProjectListModel>();
const txtSearch = ref("");
const menuForm = ref();
const roleMenuDialog = ref();

// The open tab, role and person live in the URL (?tab=roles&role=ID, ?tab=people&user=NAME),
// so other pages can link here
const TABS = ["all", "roles", "people"];
const tab = ref<string>(
  TABS.includes(route.query.tab) ? route.query.tab : route.query.role ? "roles" : route.query.user ? "people" : "all"
);
const roleId = ref<string>(route.query.role ? String(route.query.role) : "");
const userSel = ref<string>(route.query.user ? String(route.query.user).toUpperCase() : "");
watch([tab, roleId, userSel], () => {
  const query: any = { ...route.query, tab: tab.value == "all" ? undefined : tab.value };
  query.role = tab.value == "roles" && roleId.value ? roleId.value : undefined;
  query.user = tab.value == "people" && userSel.value ? userSel.value : undefined;
  navigateTo({ query }, { replace: true });
});

const en = computed(() => locale.value == "en");
const systemName = computed(() =>
  en.value ? item.value?.PRO_NAME_EN || item.value?.PRO_NAME_LA : item.value?.PRO_NAME_LA
);
const backTo = computed(() => (item.value ? "/project/details/" + item.value.PRO_ID : "/project"));

type Named = { MENU_NAME_LA?: string | null; MENU_NAME_EN?: string | null };
const nameOf = (m: Named) => (en.value ? m.MENU_NAME_EN || m.MENU_NAME_LA : m.MENU_NAME_LA) ?? "";
const otherNameOf = (m: Named) => (en.value ? m.MENU_NAME_LA : m.MENU_NAME_EN) ?? "";
const roleNameOf = (r: RoleModel) => (en.value ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA);
const isOn = (m: { ENABLE: any }) => String(m.ENABLE) == "1";
const byOrder = (a: { MENU_ORDER: number }, b: { MENU_ORDER: number }) =>
  (Number(a.MENU_ORDER) || 0) - (Number(b.MENU_ORDER) || 0);

const allMenus = computed(() => menuStore.getAllMenuList);
// Main menus are groups; the pages a role opens are the sub menus
const mainCount = computed(() => allMenus.value.filter((m) => m.TYPE == "M").length);
const pageCount = computed(() => allMenus.value.filter((m) => m.TYPE != "M").length);
const roles = computed(() => [...roleStore.getRoleList].sort((a, b) => (a.ROLE_ORDER ?? 0) - (b.ROLE_ORDER ?? 0)));
const roleItems = computed(() =>
  roles.value.map((r) => ({ value: String(r.ROLE_ID), title: `${roleNameOf(r)} · ${r.ROLE_CODE}` }))
);
const activeRole = computed(() => roles.value.find((r) => String(r.ROLE_ID) == roleId.value) ?? null);

const subsOf = (main: AllMenuModel) => allMenus.value.filter((m) => m.SUB_MENU_ID == main.MENU_ID).sort(byOrder);

// How many roles can open each menu
const roleCounts = computed(() => {
  const m = new Map<string, Set<string>>();
  for (const x of menuStore.roleMenuList) {
    const k = String(x.MENU_ID);
    if (!m.has(k)) m.set(k, new Set());
    m.get(k)!.add(String(x.ROLE_ID));
  }
  return m;
});
const roleCount = (m: AllMenuModel) => roleCounts.value.get(String(m.MENU_ID))?.size ?? 0;
// How many people have each menu as a personal menu
const personalCount = (m: AllMenuModel) =>
  new Set(menuStore.userMenuList.filter((x) => String(x.MENU_ID) == String(m.MENU_ID)).map((x) => x.USER_NAME)).size;

// A menu in use cannot be deleted: why, or "" when it can
const blockReason = (m: AllMenuModel) => {
  const subs = m.TYPE == "M" ? subsOf(m).length : 0;
  if (subs > 0) return t("menuHasSubs", { n: subs }, subs);
  const n = roleCount(m);
  if (n > 0) return t("menuInRoles", { n }, n);
  const p = personalCount(m);
  return p > 0 ? t("menuInPersonal", { n: p }, p) : "";
};

const groups = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  const hit = (m: AllMenuModel) =>
    !q || [m.MENU_NAME_LA, m.MENU_NAME_EN, m.PATH].some((v) => (v ?? "").toLowerCase().includes(q));
  return allMenus.value
    .filter((m) => m.TYPE == "M")
    .sort(byOrder)
    .map((main) => {
      const subs = subsOf(main);
      return { main, subs: hit(main) ? subs : subs.filter(hit), shown: hit(main) || subs.some(hit) };
    })
    .filter((g) => g.shown);
});

// The selected role's menus, grouped under their main menu
const roleMenus = computed(() => menuStore.roleMenuList.filter((x) => String(x.ROLE_ID) == roleId.value));
const roleMenuPages = (id: any) =>
  menuStore.roleMenuList.filter((x) => String(x.ROLE_ID) == String(id) && x.TYPE != "M").length;
// Menus grouped under their main menu (a role's or a person's)
const groupsOf = (mine: MenuModel[]) => {
  const mainIds = new Set<string>();
  mine.forEach((x) => mainIds.add(String(x.TYPE == "M" ? x.MENU_ID : x.SUB_MENU_ID)));
  return [...mainIds]
    .map((id) => {
      const main: any =
        mine.find((x) => String(x.MENU_ID) == id) ?? allMenus.value.find((x) => String(x.MENU_ID) == id);
      return main
        ? { main, subs: mine.filter((x) => String(x.SUB_MENU_ID) == id).sort(byOrder) }
        : null;
    })
    .filter((g): g is { main: any; subs: MenuModel[] } => !!g)
    .sort((a, b) => byOrder(a.main, b.main));
};

// People with personal menus, with their name and role from the system's users
const users = computed(() => roleStore.getUserRoleList);
const personName = (u: UserRoleModel) => (en.value ? u.FULL_NAME_EN || u.FULL_NAME_LA : u.FULL_NAME_LA);
const people = computed(() => {
  const names = [...new Set(menuStore.userMenuList.map((x) => x.USER_NAME))];
  return names
    .map((name) => {
      const u = users.value.find((x) => String(x.USER_NAME).toUpperCase() == name);
      const r = roles.value.find((x) => String(x.ROLE_ID) == String(u?.ROLE_ID));
      return {
        USER_NAME: name,
        name: (u && personName(u)) || name,
        role: r ? roleNameOf(r) : "",
        pages: menuStore.userMenuList.filter((x) => x.USER_NAME == name && x.TYPE != "M").length,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
});
const peopleItems = computed(() => people.value.map((p) => ({ value: p.USER_NAME, title: `${p.name} · ${p.USER_NAME}` })));
const activePerson = computed(() => people.value.find((p) => p.USER_NAME == userSel.value) ?? null);
const personMenus = computed(() => menuStore.userMenuList.filter((x) => x.USER_NAME == userSel.value));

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
  nuxtApp.$openLoading();
  await Promise.all([
    menuStore.acGetAllMenuList({ project_id: item.value.PRO_ID }),
    menuStore.acGetRoleMenuList({ project_id: item.value.PRO_ID, role_id: "" }),
    roleStore.acGetRoleList({ project_id: item.value.PRO_ID }),
    roleStore.acGetRoleDetailList({ project_id: item.value.PRO_ID, role_id: "" }),
    menuStore.acGetUserMenuList({ project_id: item.value.PRO_ID, user_name: "" }),
  ]);
  nuxtApp.$closeLoading();
  if (!activeRole.value && roles.value.length) roleId.value = String(roles.value[0]!.ROLE_ID);
  if (!activePerson.value && people.value.length) userSel.value = people.value[0]!.USER_NAME;
});

const onLoadAllMenu = async () => {
  nuxtApp.$openLoading();
  await Promise.all([
    menuStore.acGetAllMenuList({ project_id: item.value?.PRO_ID }),
    menuStore.acGetRoleMenuList({ project_id: item.value?.PRO_ID, role_id: "" }),
    menuStore.acGetUserMenuList({ project_id: item.value?.PRO_ID, user_name: "" }),
  ]);
  nuxtApp.$closeLoading();
};

const onLoadPersonal = async (show?: string) => {
  nuxtApp.$openLoading();
  await menuStore.acGetUserMenuList({ project_id: item.value?.PRO_ID, user_name: "" });
  nuxtApp.$closeLoading();
  if (show) userSel.value = show;
  else if (!activePerson.value) userSel.value = people.value[0]?.USER_NAME ?? "";
};

// The picker saved for a role, or for a person (then show that person)
const onDialogSaved = (userName?: string) => (userName ? onLoadPersonal(userName) : onLoadMenuRole());

const onLoadMenuRole = async () => {
  nuxtApp.$openLoading();
  await menuStore.acGetRoleMenuList({ project_id: item.value?.PRO_ID, role_id: "" });
  nuxtApp.$closeLoading();
};

const onDeleteMenuItem = (m: AllMenuModel) => {
  if (blockReason(m)) return;
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      nuxtApp.$openLoading();
      const result = await menuStore.acInsertMenu({ menu_id: m.MENU_ID, action: ACTION_CODE.DELETE });
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") {
        if (m.ICON) {
          // REMOVE OLD FILE
          await fileStore.acRemoveFile({ path: m.ICON }).catch(() => {});
        }
        nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(onLoadAllMenu);
      } else {
        nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
      }
    })
    .catch(() => {});
};

// The menus to take away: a main menu takes its sub menus, and the last sub menu of a
// group takes its main menu, so no empty group is left
const removalOf = (mine: MenuModel[], menuId: string) => {
  const menuList = mine.filter((el) => el.MENU_ID == menuId || el.SUB_MENU_ID == menuId).map(({ MENU_ID }) => MENU_ID);
  const sub = mine.find((el) => el.MENU_ID == menuId && el.TYPE != "M");
  if (sub?.SUB_MENU_ID) {
    const others = mine.filter((el) => el.SUB_MENU_ID == sub.SUB_MENU_ID && el.MENU_ID != menuId);
    if (others.length == 0 && mine.some((el) => el.MENU_ID == sub.SUB_MENU_ID)) menuList.push(sub.SUB_MENU_ID);
  }
  return menuList;
};

const onDeletePersonalItem = (menuId: string) => {
  const menuList = removalOf(personMenus.value, menuId);
  if (!activePerson.value || menuList.length == 0) return;
  const userName = activePerson.value.USER_NAME;
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      nuxtApp.$openLoading();
      const result = await menuStore.acInsertMenuUser({
        project_id: item.value?.PRO_ID,
        user_name: userName,
        menu_id: menuList.toString(),
        action: ACTION_CODE.DELETE,
      });
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") {
        nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(() => onLoadPersonal());
      } else {
        nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
      }
    })
    .catch(() => {});
};

const onDeleteMenuRoleItem = (menuId: string) => {
  const menuList = removalOf(roleMenus.value, menuId);
  if (!activeRole.value || menuList.length == 0) return;
  const role = activeRole.value;
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      nuxtApp.$openLoading();
      const result = await menuStore.acInsertMenuRole({
        role_id: role.ROLE_ID,
        menu_id: menuList.toString(),
        action: ACTION_CODE.DELETE,
      });
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") {
        nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(onLoadMenuRole);
      } else {
        nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
      }
    })
    .catch(() => {});
};
</script>

<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.menus-page__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  color: var(--color-text-subtle);
  text-decoration: none;
}
.menus-page__back:hover {
  color: var(--color-primary);
}
.menus-page__back:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.menus-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
}
.menus-head__icon {
  display: grid;
  place-items: center;
  flex: 0 0 48px;
  height: 48px;
  border-radius: 10px;
  background: rgb(var(--v-theme-primary), 0.1);
  color: var(--color-primary);
}
.menus-head__text {
  min-width: 0;
}
.menus-head__title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 12px;
}
.menus-head__title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.menus-head__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  padding: 1px 7px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface);
  color: var(--color-text-strong);
}
.menus-head__sub {
  color: var(--color-text-subtle);
}
.menus-head__actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
  flex-shrink: 0;
}
.menus-head__btn-icon {
  color: inherit;
}
.menus-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.menus-muted {
  color: var(--color-text-subtle);
}

.menus-tabs {
  margin-bottom: 16px;
  border-bottom: 1px solid var(--color-line);
}
.access__role-meta {
  font-size: var(--font-size-small);
  font-weight: 400;
  color: var(--color-text-subtle);
}
.menus-tabs__count {
  margin-left: 8px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface-page);
  font-size: var(--font-size-small);
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
}

.menus-card {
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface);
  overflow: hidden;
}
.menus-card__toolbar {
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.menus-card__search {
  max-width: 360px;
}

/* Quiet table */
.menus-table-wrap {
  overflow-x: auto;
}
.menus-table {
  width: 100%;
  border-collapse: collapse;
  color: var(--color-text-strong);
}
.menus-table thead th {
  height: 44px;
  padding: 0 16px;
  background: var(--color-surface-page);
  border-bottom: 1px solid var(--color-line);
  color: var(--color-text-subtle);
  font-size: var(--font-size-small);
  font-weight: 600;
  text-align: start;
  white-space: nowrap;
}
.menus-table td,
.menus-table tbody th {
  padding: 0 16px;
  border-bottom: 1px solid var(--color-line);
  font-weight: inherit;
  text-align: start;
}
.menus-table tbody:last-child tr:last-child td,
.menus-table tbody:last-child tr:last-child th {
  border-bottom: 0;
}
.col-status,
.col-roles,
.col-order {
  width: 1%;
  white-space: nowrap;
}
.col-action {
  width: 56px;
  text-align: end !important;
}

.menu-group th,
.menu-group td {
  height: 60px;
}
.menu-group__inner {
  display: flex;
  align-items: center;
  gap: 12px;
}
.menu-group__add {
  color: var(--color-text-strong);
}
.col-action--group {
  width: auto;
  white-space: nowrap;
}
.menu-group__counts {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.access__row--empty {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.menu-row td {
  height: 56px;
}
.menu-row:hover td {
  background: var(--color-surface-page);
}
.menu-row__name {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-left: 44px;
}
.menu-row--empty td {
  height: 44px;
  padding-left: 60px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.menu-name {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.menu-name__main {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  font-weight: 600;
}
.menu-row .menu-name__main {
  font-weight: 500;
}
.menu-name__sub {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.menu-name__path-mobile {
  display: none;
}
.menu-path,
.menu-name__path-mobile {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
  overflow-wrap: anywhere;
}
.menu-off {
  padding: 0 6px;
  border-radius: 6px;
  background: var(--color-surface-page);
  border: 1px solid var(--color-line);
  font-size: var(--font-size-small);
  font-weight: 500;
  color: var(--color-text-subtle);
}
.menu-off--phone {
  display: none;
}
.menu-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
.menu-status__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgb(var(--v-theme-success));
}
.menu-status--off {
  color: var(--color-text-subtle);
}
.menu-status--off .menu-status__dot {
  background: var(--color-line-strong);
}
.menu-num {
  font-variant-numeric: tabular-nums;
}
.menu-num--subtle {
  color: var(--color-text-subtle);
}

.menus-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
}
.menus-empty--inline {
  padding: 32px 16px;
}
.menus-empty__icon {
  color: var(--color-line-strong);
  margin-bottom: 8px;
}
.menus-empty__hint {
  max-width: 420px;
  margin-top: 4px;
  text-align: center;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.menus-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}

/* Access rights */
.access {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}
.access > .menus-empty {
  grid-column: 1 / -1;
}
.access__roles {
  display: flex;
  flex-direction: column;
  padding: 6px;
}
.access__role {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 48px;
  padding: 6px 10px;
  border-radius: 8px;
  color: var(--color-text-strong);
  text-align: start;
}
.access__role:hover {
  background: var(--color-surface-page);
}
.access__role:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
}
.access__role--on {
  background: rgb(var(--v-theme-primary), 0.08);
  color: var(--color-primary-dark);
}
.access__role--on:hover {
  background: rgb(var(--v-theme-primary), 0.12);
}
.access__role-name {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-weight: 600;
}
.access__role-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  font-weight: 400;
  color: var(--color-text-subtle);
}
.access__role-count {
  min-width: 28px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface-page);
  font-size: var(--font-size-small);
  font-variant-numeric: tabular-nums;
  text-align: center;
  color: var(--color-text-subtle);
}
.access__role--on .access__role-count {
  background: var(--color-surface);
}
.access__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.access__title {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text-strong);
}
.access__sub {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.access__group-head {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 0 8px 0 16px;
  background: var(--color-surface-page);
  border-bottom: 1px solid var(--color-line);
}
.access__group-name {
  flex: 1;
  font-weight: 600;
}
.access__row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 52px;
  padding: 4px 8px 4px 50px;
  border-bottom: 1px solid var(--color-line);
}
.access__row .menu-name {
  flex: 1;
}
.access__group:last-child .access__row:last-child {
  border-bottom: 0;
}

@media (max-width: 959px) {
  .access {
    grid-template-columns: minmax(0, 1fr);
  }
  .col-path,
  .col-order {
    display: none;
  }
  .menu-name__path-mobile {
    display: block;
  }
  .menu-name__sub {
    display: none;
  }
  .menu-group .menu-name__sub {
    display: block;
  }
}
@media (max-width: 599px) {
  /* Three tabs share the width of a phone */
  .menus-tabs :deep(.v-tab) {
    min-width: 0;
    padding: 0 6px;
    font-size: var(--font-size-small);
  }
  .menus-tabs__count {
    margin-left: 4px;
    padding: 0 4px;
  }
  .menus-head {
    flex-wrap: wrap;
  }
  .menus-head__title {
    font-size: 20px;
  }
  .menus-head__actions {
    width: 100%;
    margin-left: 0;
  }
  .menus-head__actions > * {
    flex: 1;
  }
  .menus-card__toolbar {
    padding: 12px;
  }
  .menus-card__search {
    max-width: none;
  }
  .col-status,
  .col-roles {
    display: none;
  }
  .menu-off--phone {
    display: inline-block !important;
  }
  .menus-table td,
  .menus-table tbody th {
    padding: 0 12px;
  }
  .menu-row__name {
    padding-left: 0;
  }
  .menu-group__add {
    padding: 0 6px !important;
    min-width: 0 !important;
  }
  .access__row {
    padding-left: 16px;
  }
}
</style>
