<template>
  <div class="roles-page">
    <nuxt-link :to="backTo" class="roles-page__back">
      <Icon name="material-symbols:arrow-back-rounded" size="1.1rem" />
      {{ systemName || $t("backToList") }}
    </nuxt-link>

    <header class="roles-head">
      <span class="roles-head__icon">
        <Icon :name="item?.PRO_ICON || 'gg:website'" size="1.6rem" />
      </span>
      <div class="roles-head__text">
        <div class="roles-head__title-row">
          <h1 class="roles-head__title">{{ $t("systemRoles") }}</h1>
          <span v-if="item" class="roles-head__code">{{ item.PRO_ID }}</span>
        </div>
        <p class="roles-head__sub">{{ $t("roleCount", { n: dataList.length }, dataList.length) }}</p>
      </div>
      <div class="roles-head__actions">
        <v-btn
          v-if="item"
          variant="outlined"
          rounded="lg"
          height="40"
          class="text-none roles-neutral"
          :to="'/project/menu/' + item.PRO_ID"
        >
          <Icon name="material-symbols:menu-rounded" size="1.2rem" class="mr-1" />
          {{ $t("menuSettings") }}
        </v-btn>
        <v-btn v-if="tab == 'roles'" color="primary" variant="flat" rounded="lg" height="40" class="text-none" @click="openNew">
          <Icon name="material-symbols:add-rounded" size="1.25rem" class="roles-head__btn-icon mr-1" />
          {{ $t("addRole") }}
        </v-btn>
      </div>
    </header>

    <v-tabs v-model="tab" color="primary" density="comfortable" class="roles-tabs" :grow="phone">
      <v-tab value="roles" class="text-none">
        {{ $t("rolesTab") }}
        <span class="roles-tabs__count">{{ dataList.length }}</span>
      </v-tab>
      <v-tab value="matrix" class="text-none">
        {{ $t("roleMatrix") }}
        <span v-if="matrix?.changeCount" class="roles-tabs__count roles-tabs__count--changed">{{ matrix.changeCount }}</span>
      </v-tab>
    </v-tabs>

    <project-role-matrix v-show="tab == 'matrix'" ref="matrix" :roles="ordered" @saved="onLoad" />

    <v-card v-show="tab == 'roles'" class="roles-table" rounded="lg" elevation="0">
      <div class="roles-table__toolbar">
        <v-text-field
          v-model="txtSearch"
          class="roles-table__search"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
          :placeholder="$t('searchRoleHint')"
          :aria-label="$t('Search')"
        >
          <template #prepend-inner>
            <Icon name="material-symbols:search-rounded" size="1.25rem" class="roles-muted" />
          </template>
        </v-text-field>
        <p class="roles-table__order-note" aria-live="polite">
          <template v-if="orderState == 'saving'">{{ $t("savingOrder") }}</template>
          <template v-else-if="orderState == 'saved'">
            <Icon name="material-symbols:check-rounded" size="1rem" class="roles-ok" />
            {{ $t("orderSaved") }}
          </template>
          <template v-else-if="!mobile && !canReorder && dataList.length > 1">{{ $t("reorderRolesNeedsOrder") }}</template>
        </p>
      </div>

      <v-data-table
        class="roles-table__grid"
        :headers="headers"
        :items="filteredList"
        :items-per-page="-1"
        v-model:sort-by="sortBy"
        :row-props="rowProps"
        :hide-default-header="mobile"
        item-value="ROLE_ID"
        density="comfortable"
        hide-default-footer
      >
        <template v-if="mobile" #item="{ item }: any">
          <tr class="role-row-mobile">
            <td class="role-row-mobile__order">{{ item.ROLE_ORDER }}</td>
            <td>
              <div class="role-name">
                <span class="role-name__main">
                  {{ nameOf(item) }}
                  <span v-if="isDefault(item)" class="role-default">{{ $t("defaultBadge") }}</span>
                </span>
                <span class="role-row-mobile__meta">
                  <span class="role-code">{{ item.ROLE_CODE }}</span>
                  <nuxt-link
                    :to="{ path: '/project/user/' + item.PRO_ID, query: { role: item.ROLE_ID } }"
                    class="role-count role-count--inline"
                    :aria-label="$t('viewUsersOfRole', { n: userCount(item), name: nameOf(item) }, userCount(item))"
                  >
                    {{ $t("userCount", { n: userCount(item) }, userCount(item)) }}
                  </nuxt-link>
                  <nuxt-link
                    :to="menuLink(item)"
                    class="role-count role-count--inline"
                    :aria-label="$t('viewMenusOfRole', { n: menuCount(item), name: nameOf(item) }, menuCount(item))"
                  >
                    {{ $t("menuCount", { n: menuCount(item) }, menuCount(item)) }}
                  </nuxt-link>
                </span>
              </div>
            </td>
            <td class="text-end role-row-mobile__action">
              <project-role-row-actions
                v-bind="rowActionProps(item)"
                @edit="roleDialog.openEdit(item, userCount(item))"
                @delete="onDeleteItem(item)"
                @copy="copyDialog.show(item)"
                @move="moveDialog.show(item)"
                @set-default="onSetDefault(item)"
                @up="moveBy(item, -1)"
                @down="moveBy(item, 1)"
              />
            </td>
          </tr>
        </template>

        <template #item.ROLE_ORDER="{ item }: any">
          <span class="role-order">
            <span
              v-if="canReorder"
              class="role-handle"
              :title="$t('dragToReorder', { name: nameOf(item) })"
              aria-hidden="true"
              @pointerdown="drag.armed = String(item.ROLE_ID)"
              @pointerup="drag.armed = ''"
            >
              <Icon name="material-symbols:drag-indicator" size="1.1rem" />
            </span>
            {{ item.ROLE_ORDER }}
          </span>
        </template>

        <template #item.ROLE_NAME_LA="{ item }: any">
          <div class="role-name">
            <span class="role-name__main">
              {{ nameOf(item) }}
              <span v-if="isDefault(item)" class="role-default">{{ $t("defaultBadge") }}</span>
            </span>
            <span class="role-name__sub">{{ otherNameOf(item) }}</span>
          </div>
        </template>

        <template #item.ROLE_CODE="{ item }: any">
          <span class="role-code role-code--chip">{{ item.ROLE_CODE }}</span>
        </template>

        <template #item.USERS="{ item }: any">
          <nuxt-link
            :to="{ path: '/project/user/' + item.PRO_ID, query: { role: item.ROLE_ID } }"
            class="role-count"
            :aria-label="$t('viewUsersOfRole', { n: userCount(item), name: nameOf(item) }, userCount(item))"
          >
            <Icon name="material-symbols:group-outline-rounded" class="role-muted" />
            {{ userCount(item) }}
          </nuxt-link>
        </template>

        <template #item.MENUS="{ item }: any">
          <nuxt-link
            :to="menuLink(item)"
            class="role-count"
            :aria-label="$t('viewMenusOfRole', { n: menuCount(item), name: nameOf(item) }, menuCount(item))"
          >
            <Icon name="material-symbols:menu-rounded" class="role-muted" />
            {{ menuCount(item) }}
          </nuxt-link>
        </template>

        <template #item.MODIFIED_AT="{ item }: any">
          <div class="role-name">
            <span class="role-date">{{ item.MODIFIED_AT || item.CREATED_AT || "—" }}</span>
            <span class="role-name__sub">{{ item.MODIFIED_BY || item.CREATED_BY }}</span>
          </div>
        </template>

        <template #item.ACTION="{ item }: any">
          <project-role-row-actions
            v-bind="rowActionProps(item)"
            @edit="roleDialog.openEdit(item, userCount(item))"
            @delete="onDeleteItem(item)"
            @copy="copyDialog.show(item)"
            @move="moveDialog.show(item)"
            @set-default="onSetDefault(item)"
            @up="moveBy(item, -1)"
            @down="moveBy(item, 1)"
          />
        </template>

        <template #no-data>
          <div class="roles-empty">
            <Icon name="material-symbols:shield-person-outline-rounded" size="2.5rem" class="roles-empty__icon" />
            <template v-if="dataList.length == 0">
              <p class="roles-empty__title">{{ $t("noRoleYet") }}</p>
              <v-btn variant="outlined" rounded="lg" class="text-none mt-3 roles-neutral" @click="openNew">
                {{ $t("addRole") }}
              </v-btn>
            </template>
            <p v-else class="roles-empty__title">{{ $t("noRoleFound") }}</p>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <project-role-dialog
      v-if="item"
      ref="roleDialog"
      :project-id="item.PRO_ID"
      :default-role="defaultRole"
      @saved="onLoad"
    />
    <project-role-copy-dialog v-if="item" ref="copyDialog" :project-id="item.PRO_ID" :roles="dataList" @saved="onLoad" />
    <project-role-move-users-dialog ref="moveDialog" :roles="ordered" :users="users" @saved="onLoad" />
  </div>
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

const projectStore = useProjectStore();
const roleStore = useRoleStore();
const menuStore = useMenuStore();

const item = ref<ProjectListModel>();
const dataList = ref<RoleModel[]>([]);
const users = ref<UserRoleModel[]>([]);
const txtSearch = ref("");
const roleDialog = ref();
const copyDialog = ref();
const moveDialog = ref();
const matrix = ref();

// The open tab lives in the URL (?tab=matrix) so other pages can link to it
const tab = ref<string>(route.query.tab == "matrix" ? "matrix" : "roles");
watch(tab, () => navigateTo({ query: { ...route.query, tab: tab.value == "roles" ? undefined : tab.value } }, { replace: true }));

const en = computed(() => locale.value == "en");
const systemName = computed(() =>
  en.value ? item.value?.PRO_NAME_EN || item.value?.PRO_NAME_LA : item.value?.PRO_NAME_LA
);
const backTo = computed(() => (item.value ? "/project/details/" + item.value.PRO_ID : "/project"));

const nameOf = (r: RoleModel) => (en.value ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA);
const otherNameOf = (r: RoleModel) => (en.value ? r.ROLE_NAME_LA : r.ROLE_NAME_EN);
const isDefault = (r: RoleModel) => r.IS_DEFAULT == 1;
const defaultRole = computed(() => dataList.value.find(isDefault) ?? null);

// Users and menu pages per role
const userCounts = computed(() => {
  const m = new Map<string, number>();
  for (const u of users.value) m.set(String(u.ROLE_ID), (m.get(String(u.ROLE_ID)) ?? 0) + 1);
  return m;
});
const menuCounts = computed(() => {
  const m = new Map<string, number>();
  for (const x of menuStore.roleMenuList) {
    if (x.TYPE == "M") continue; // group headings, not pages
    m.set(String(x.ROLE_ID), (m.get(String(x.ROLE_ID)) ?? 0) + 1);
  }
  return m;
});
const menuLink = (r: RoleModel) => ({ path: "/project/menu/" + r.PRO_ID, query: { tab: "roles", role: r.ROLE_ID } });
const userCount = (r: RoleModel) => userCounts.value.get(String(r.ROLE_ID)) ?? 0;
const menuCount = (r: RoleModel) => menuCounts.value.get(String(r.ROLE_ID)) ?? 0;

// A role in use cannot be deleted: why, or "" when it can
const blockReason = (r: RoleModel) => {
  if (isDefault(r)) return t("roleIsDefault");
  const n = userCount(r);
  return n > 0 ? t("roleHasUsers", { n }, n) : "";
};

// Roles by their order number: the order that drag, move up/down and the matrix use
const ordered = computed(() => [...dataList.value].sort((a, b) => (Number(a.ROLE_ORDER) || 0) - (Number(b.ROLE_ORDER) || 0)));
const indexOf = (r: RoleModel) => ordered.value.findIndex((x) => x.ROLE_ID == r.ROLE_ID);
const rowActionProps = (r: RoleModel) => ({
  blockReason: blockReason(r),
  isDefault: isDefault(r),
  users: userCount(r),
  canUp: indexOf(r) > 0,
  canDown: indexOf(r) >= 0 && indexOf(r) < ordered.value.length - 1,
});

const filteredList = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  if (!q) return dataList.value;
  return dataList.value.filter((r) =>
    [r.ROLE_CODE, r.ROLE_NAME_LA, r.ROLE_NAME_EN].some((v) => (v ?? "").toLowerCase().includes(q))
  );
});

const headers = computed<any[]>(() =>
  mobile.value
    ? [
        { title: "", key: "ROLE_ORDER", width: 40 },
        { title: t("role"), key: "ROLE_NAME_LA", value: (r: RoleModel) => nameOf(r) },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 48 },
      ]
    : [
        { title: t("order"), key: "ROLE_ORDER", align: "start", width: 80 },
        { title: t("role"), key: "ROLE_NAME_LA", align: "start", value: (r: RoleModel) => nameOf(r) },
        { title: t("roleCode"), key: "ROLE_CODE", align: "start" },
        { title: t("usersColumn"), key: "USERS", align: "start", value: (r: RoleModel) => userCount(r) },
        { title: t("menu"), key: "MENUS", align: "start", value: (r: RoleModel) => menuCount(r) },
        { title: t("lastModified"), key: "MODIFIED_AT", align: "start", sortable: false },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 56 },
      ]
);

// ---- Order: drag a row by its handle (desktop), or move up/down in the row menu ----
// Dragging works only on the full list sorted by order, where the order on screen is the real one
const sortBy = ref<any[]>([{ key: "ROLE_ORDER", order: "asc" }]);
const canReorder = computed(
  () =>
    !mobile.value &&
    !(txtSearch.value ?? "").trim() &&
    sortBy.value.length == 1 &&
    sortBy.value[0].key == "ROLE_ORDER" &&
    sortBy.value[0].order == "asc"
);
const drag = reactive({ id: "", over: "", armed: "" });
const onDragEnd = () => Object.assign(drag, { id: "", over: "", armed: "" });
const rowProps = ({ item: r }: { item: RoleModel }) => {
  const id = String(r.ROLE_ID);
  return {
    draggable: canReorder.value && drag.armed == id ? "true" : "false",
    class: { "role-drop": drag.id && drag.over == id && drag.id != id, "role-dragging": drag.id == id },
    onDragstart: (e: DragEvent) => {
      if (!canReorder.value || drag.armed != id) return e.preventDefault();
      drag.id = id;
      e.dataTransfer?.setData("text/plain", id);
      if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
    },
    onDragover: (e: DragEvent) => {
      if (!drag.id) return;
      e.preventDefault();
      drag.over = id;
    },
    onDrop: (e: DragEvent) => {
      if (!drag.id) return;
      e.preventDefault();
      const list = [...ordered.value];
      const from = list.findIndex((x) => String(x.ROLE_ID) == drag.id);
      const to = list.findIndex((x) => String(x.ROLE_ID) == id);
      onDragEnd();
      if (from < 0 || to < 0 || from == to) return;
      const [moved] = list.splice(from, 1);
      list.splice(to, 0, moved!);
      saveOrder(list);
    },
    onDragend: onDragEnd,
  };
};
const moveBy = (r: RoleModel, step: number) => {
  const list = [...ordered.value];
  const from = indexOf(r);
  const to = from + step;
  if (from < 0 || to < 0 || to >= list.length) return;
  [list[from], list[to]] = [list[to]!, list[from]!];
  saveOrder(list);
};
const orderState = ref<"" | "saving" | "saved">("");
let orderTimer: ReturnType<typeof setTimeout> | undefined;
// Numbers the list 1..n and saves the roles whose number changed, one by one
const saveOrder = async (list: RoleModel[]) => {
  const changed = list.map((r, i) => ({ r, order: i + 1 })).filter((x) => Number(x.r.ROLE_ORDER) != x.order);
  if (changed.length == 0) return;
  changed.forEach((x) => (x.r.ROLE_ORDER = x.order)); // shows the new order at once
  clearTimeout(orderTimer);
  orderState.value = "saving";
  for (const x of changed) {
    const result: ResponseModel = await roleStore.acInsertRole(roleUpdateBody(x.r, { order: x.order }));
    if (result.ERROR_CODE != "00") {
      orderState.value = "";
      nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC).then(onLoad);
      return;
    }
  }
  orderState.value = "saved";
  orderTimer = setTimeout(() => (orderState.value = ""), 2500);
};
onBeforeUnmount(() => clearTimeout(orderTimer));

// The default role is the one new users get; the server clears the old default
const onSetDefault = (r: RoleModel) => {
  const old = defaultRole.value;
  const text = old
    ? t("confirmSetDefault", { name: nameOf(r), old: nameOf(old) })
    : t("confirmSetDefaultFirst", { name: nameOf(r) });
  nuxtApp
    .$openAlert("Q", text)
    .then(async () => {
      nuxtApp.$openLoading();
      const result: ResponseModel = await roleStore.acInsertRole(roleUpdateBody(r, { is_default: 1 }));
      nuxtApp.$closeLoading();
      nuxtApp.$openAlert(result.ERROR_CODE == "00" ? "S" : "E", result.ERROR_CODE + ": " + result.ERROR_DESC).then(onLoad);
    })
    .catch(() => {});
};

const openNew = () => {
  const next = Math.max(0, ...dataList.value.map((r) => Number(r.ROLE_ORDER) || 0)) + 1;
  roleDialog.value?.openNew(next);
};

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
  await onLoad();
});

const onLoad = async () => {
  const id = item.value?.PRO_ID;
  nuxtApp.$openLoading();
  await Promise.all([
    roleStore.acGetRoleList({ project_id: id }),
    roleStore.acGetRoleDetailList({ project_id: id, role_id: "" }),
    menuStore.acGetRoleMenuList({ project_id: id, role_id: "" }),
    menuStore.acGetAllMenuList({ project_id: id }),
  ]);
  dataList.value = roleStore.getRoleList;
  users.value = roleStore.getUserRoleList;
  nuxtApp.$closeLoading();
};

const onDeleteItem = (r: RoleModel) => {
  if (blockReason(r)) return;
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      nuxtApp.$openLoading();
      const result: ResponseModel = await roleStore.acInsertRole({ role_id: r.ROLE_ID, action: ACTION_CODE.DELETE });
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") {
        nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(onLoad);
      } else {
        nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
      }
    })
    .catch(() => {});
};
</script>

<style scoped>
.roles-page__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  color: var(--color-text-subtle);
  text-decoration: none;
}
.roles-page__back:hover {
  color: var(--color-primary);
}
.roles-page__back:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.roles-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}
.roles-head__icon {
  display: grid;
  place-items: center;
  flex: 0 0 48px;
  height: 48px;
  border-radius: 10px;
  background: rgb(var(--v-theme-primary), 0.1);
  color: var(--color-primary);
}
.roles-head__text {
  min-width: 0;
}
.roles-head__title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 12px;
}
.roles-head__title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.roles-head__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  padding: 1px 7px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface);
  color: var(--color-text-strong);
}
.roles-head__sub {
  color: var(--color-text-subtle);
}
.roles-head__actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
  flex-shrink: 0;
}
.roles-head__btn-icon {
  color: inherit;
}
.roles-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.roles-muted {
  color: var(--color-text-subtle);
}

.roles-table {
  border: 1px solid var(--color-line);
  overflow: hidden;
}
.roles-table__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.roles-table__search {
  flex: 0 1 360px;
  min-width: 220px;
}
.roles-table__order-note {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.roles-ok {
  color: rgb(var(--v-theme-success));
}

.roles-tabs {
  margin-bottom: 16px;
  border-bottom: 1px solid var(--color-line);
}
.roles-tabs__count {
  margin-left: 8px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface-page);
  font-size: var(--font-size-small);
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
}
.roles-tabs__count--changed {
  border-color: var(--color-primary);
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
  color: var(--color-primary-dark);
}

/* Drag to reorder */
.role-handle {
  display: inline-grid;
  place-items: center;
  width: 18px;
  height: 28px;
  margin-right: 6px;
  border-radius: 6px;
  color: var(--color-line-strong);
  cursor: grab;
  touch-action: none;
  vertical-align: middle;
}
.role-handle:hover {
  color: var(--color-text-subtle);
  background: var(--color-surface-page);
}
.roles-table__grid :deep(tr.role-dragging) td {
  opacity: 0.45;
}
.roles-table__grid :deep(tr.role-drop) td {
  background: color-mix(in srgb, var(--color-primary) 8%, transparent) !important;
}

/* Quiet table: overrides the global .v-table styles in vuetify.css */
.roles-table__grid {
  color: var(--color-text-strong) !important;
  font-size: var(--font-size-root) !important;
}
.roles-table__grid :deep(thead) {
  background-color: transparent !important;
}
.roles-table__grid :deep(thead th) {
  background-color: var(--color-surface-page) !important;
  color: var(--color-text-subtle) !important;
  font-size: var(--font-size-small);
  font-weight: 600 !important;
  border-bottom: 1px solid var(--color-line) !important;
  white-space: nowrap;
}
.roles-table__grid :deep(tbody tr) {
  background-color: transparent !important;
}
.roles-table__grid :deep(tbody tr:hover) {
  background-color: var(--color-surface-page) !important;
}
.roles-table__grid :deep(tbody td) {
  border-bottom: 1px solid var(--color-line) !important;
  height: 60px !important;
}
.roles-table__grid :deep(tbody tr:last-child td) {
  border-bottom: 0 !important;
}

.role-order {
  display: inline-flex;
  align-items: center;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
}
.role-name {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.role-name__main {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  font-weight: 600;
}
.role-name__sub {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.role-default {
  display: inline-block;
  padding: 0 8px;
  border-radius: 6px;
  background: rgb(var(--v-theme-primary), 0.08);
  color: var(--color-primary-dark);
  font-size: var(--font-size-small);
  font-weight: 600;
  line-height: 20px;
}
.role-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-strong);
}
/* Quiet code chip: grey fill, no border, one height for every row */
.role-code--chip {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  background: var(--color-surface-page);
  font-weight: 500;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
/* Row hover uses the same grey; step the chip up so it stays visible */
.roles-table__grid :deep(tbody tr:hover) .role-code--chip {
  background: var(--color-line);
}
.role-count {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 48px;
  padding: 2px 6px;
  margin-left: -6px;
  border-radius: 6px;
  color: var(--color-text-strong);
  font-variant-numeric: tabular-nums;
  text-decoration: none;
}
.role-count:hover {
  background: var(--color-surface-page);
  color: var(--color-primary);
}
.role-count:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
.role-date {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.role-row-mobile td {
  padding-top: 10px !important;
  padding-bottom: 10px !important;
}
.role-row-mobile__order {
  width: 40px;
  color: var(--color-text-subtle);
  font-variant-numeric: tabular-nums;
}
.role-row-mobile__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  margin-top: 2px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.role-count--inline {
  min-width: 0;
  padding: 0 4px;
  margin-left: -4px;
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}
.role-row-mobile__action {
  width: 48px;
}

.roles-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
}
.roles-empty__icon {
  color: var(--color-line-strong);
  margin-bottom: 8px;
}
.roles-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}

@media (max-width: 599px) {
  .roles-head {
    flex-wrap: wrap;
  }
  .roles-head__title {
    font-size: 20px;
  }
  .roles-head__actions {
    width: 100%;
    margin-left: 0;
  }
  .roles-head__actions > * {
    flex: 1;
  }
  .roles-table__toolbar {
    padding: 12px;
  }
  .roles-table__search {
    flex: 1 1 100%;
  }
}
</style>
