<template>
  <!-- Roles × menus: tick to give a menu to a role; changes wait for Save -->
  <v-card class="mx-card" rounded="lg" elevation="0">
    <div class="mx-card__toolbar">
      <v-text-field
        v-model="txtSearch"
        class="mx-card__search"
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
          <Icon name="material-symbols:search-rounded" size="1.25rem" class="mx-muted" />
        </template>
      </v-text-field>
      <p class="mx-card__hint">{{ $t("matrixHint") }}</p>
    </div>

    <p v-if="allMenus.length == 0" class="mx-empty">{{ $t("matrixNoMenu") }}</p>
    <p v-else-if="props.roles.length == 0" class="mx-empty">{{ $t("noRoleYet") }}</p>
    <div v-else class="mx-wrap">
      <table class="mx-table">
        <thead>
          <tr>
            <th scope="col" class="mx-first">{{ $t("menu") }}</th>
            <th v-for="r in props.roles" :key="r.ROLE_ID" scope="col" class="mx-role">
              <span class="mx-role__name">{{ roleNameOf(r) }}</span>
              <span class="mx-role__code">{{ r.ROLE_CODE }}</span>
            </th>
          </tr>
        </thead>
        <tbody v-for="g in groups" :key="g.main.MENU_ID">
          <tr class="mx-group">
            <th scope="rowgroup" class="mx-first">
              <span class="mx-name">
                <menu-icon :item="g.main" small />
                <span class="mx-name__text">{{ nameOf(g.main) }}</span>
                <span v-if="!isOn(g.main)" class="mx-off">{{ $t("menuOff") }}</span>
              </span>
            </th>
            <td v-for="r in props.roles" :key="r.ROLE_ID" :class="['mx-cell', { 'mx-cell--changed': groupChanged(g, r) }]">
              <v-checkbox-btn
                :model-value="groupState(g, r) == 'all'"
                :indeterminate="groupState(g, r) == 'some'"
                color="primary"
                density="compact"
                :aria-label="$t('matrixCell', { menu: nameOf(g.main), role: roleNameOf(r) })"
                @update:model-value="toggleGroup(g, r)"
              />
            </td>
          </tr>
          <tr v-for="m in g.subs" :key="m.MENU_ID" class="mx-row">
            <th scope="row" class="mx-first">
              <span class="mx-name mx-name--sub">
                <span class="mx-name__text">{{ nameOf(m) }}</span>
                <span v-if="!isOn(m)" class="mx-off">{{ $t("menuOff") }}</span>
              </span>
            </th>
            <td v-for="r in props.roles" :key="r.ROLE_ID" :class="['mx-cell', { 'mx-cell--changed': isChanged(r, m) }]">
              <v-checkbox-btn
                :model-value="has(r, m)"
                color="primary"
                density="compact"
                :aria-label="$t('matrixCell', { menu: nameOf(m), role: roleNameOf(r) })"
                @update:model-value="(v: any) => setCell(r, m, !!v)"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <footer v-if="changeCount" class="mx-bar" aria-live="polite">
      <span class="mx-bar__text">{{ $t("matrixChanged", { n: changeCount }, changeCount) }}</span>
      <v-btn variant="text" rounded="lg" class="text-none" @click="pending.clear()">{{ $t("discardChanges") }}</v-btn>
      <v-btn color="primary" variant="flat" rounded="lg" class="text-none" @click="onSave">
        {{ $t("matrixSaveCount", { n: changeCount }, changeCount) }}
      </v-btn>
    </footer>
  </v-card>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ roles: RoleModel[] }>();
const emit = defineEmits<{ saved: [] }>();

const nuxtApp: any = useNuxtApp();
const { locale } = useI18n();
const menuStore = useMenuStore();

const txtSearch = ref("");
const en = computed(() => locale.value == "en");
const nameOf = (m: any) => (en.value ? m.MENU_NAME_EN || m.MENU_NAME_LA : m.MENU_NAME_LA) ?? "";
const roleNameOf = (r: RoleModel) => (en.value ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA);
const isOn = (m: { ENABLE: any }) => String(m.ENABLE) == "1";
const byOrder = (a: any, b: any) => (Number(a.MENU_ORDER) || 0) - (Number(b.MENU_ORDER) || 0);

const allMenus = computed(() => menuStore.getAllMenuList);
type Group = { main: AllMenuModel; subs: AllMenuModel[] };
const groups = computed<Group[]>(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  const hit = (m: AllMenuModel) => !q || [m.MENU_NAME_LA, m.MENU_NAME_EN, m.PATH].some((v) => (v ?? "").toLowerCase().includes(q));
  return allMenus.value
    .filter((m) => m.TYPE == "M")
    .sort(byOrder)
    .map((main) => {
      const subs = allMenus.value.filter((s) => s.TYPE != "M" && s.SUB_MENU_ID == main.MENU_ID).sort(byOrder);
      return { main, subs: hit(main) ? subs : subs.filter(hit), shown: hit(main) || subs.some(hit) };
    })
    .filter((g) => g.shown);
});

// What each role holds now, and the ticks not saved yet ("roleId|menuId" → on/off)
const held = computed(() => {
  const s = new Set<string>();
  for (const x of menuStore.roleMenuList) s.add(`${x.ROLE_ID}|${x.MENU_ID}`);
  return s;
});
const pending = reactive(new Map<string, boolean>());
const key = (r: RoleModel, m: AllMenuModel) => `${r.ROLE_ID}|${m.MENU_ID}`;
const has = (r: RoleModel, m: AllMenuModel) => pending.get(key(r, m)) ?? held.value.has(key(r, m));
const isChanged = (r: RoleModel, m: AllMenuModel) => pending.has(key(r, m));
const setCell = (r: RoleModel, m: AllMenuModel, on: boolean) => {
  if (held.value.has(key(r, m)) == on) pending.delete(key(r, m));
  else pending.set(key(r, m), on);
};
const changeCount = computed(() => pending.size);

// A group's box follows its sub menus; a group without sub menus is a menu of its own
const groupState = (g: Group, r: RoleModel) => {
  if (g.subs.length == 0) return has(r, g.main) ? "all" : "none";
  const n = g.subs.filter((m) => has(r, m)).length;
  return n == 0 ? "none" : n == g.subs.length ? "all" : "some";
};
const groupChanged = (g: Group, r: RoleModel) => (g.subs.length == 0 ? isChanged(r, g.main) : g.subs.some((m) => isChanged(r, m)));
const toggleGroup = (g: Group, r: RoleModel) => {
  const on = groupState(g, r) != "all";
  if (g.subs.length == 0) setCell(r, g.main, on);
  else g.subs.forEach((m) => setCell(r, m, on));
};

// Per role: one insert and one delete at most; stops at the first refusal
const onSave = async () => {
  const byRole = new Map<string, Map<string, boolean>>();
  pending.forEach((on, k) => {
    const [roleId, menuId] = k.split("|") as [string, string];
    if (!byRole.has(roleId)) byRole.set(roleId, new Map());
    byRole.get(roleId)!.set(menuId, on);
  });
  const calls: object[] = [];
  byRole.forEach((changes, roleId) => {
    const mine = menuStore.roleMenuList.filter((x) => String(x.ROLE_ID) == roleId);
    const { insert, remove } = roleMenuDiff(mine, allMenus.value, changes);
    if (insert.length) calls.push({ role_id: roleId, menu_id: insert.toString(), action: ACTION_CODE.INSERT });
    if (remove.length) calls.push({ role_id: roleId, menu_id: remove.toString(), action: ACTION_CODE.DELETE });
  });
  if (calls.length == 0) return pending.clear();
  nuxtApp.$openLoading();
  let result: ResponseModel | undefined;
  for (const body of calls) {
    result = await menuStore.acInsertMenuRole(body);
    if (result.ERROR_CODE != "00") break;
  }
  nuxtApp.$closeLoading();
  pending.clear();
  // Reload after an error too: the roles before it are saved
  nuxtApp.$openAlert(result!.ERROR_CODE == "00" ? "S" : "E", result!.ERROR_CODE + ": " + result!.ERROR_DESC).then(() => emit("saved"));
};

defineExpose({ changeCount });
</script>

<style scoped>
/* clip, not hidden: hidden would make the card the scroll box and stop the save bar sticking */
.mx-card {
  border: 1px solid var(--color-line);
  overflow: clip;
}
.mx-card__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.mx-card__search {
  flex: 0 1 360px;
  min-width: 220px;
}
.mx-card__hint {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.mx-muted {
  color: var(--color-text-subtle);
}
.mx-empty {
  padding: 48px 16px;
  text-align: center;
  color: var(--color-text-subtle);
}
.mx-wrap {
  overflow-x: auto;
}
.mx-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}
.mx-table th,
.mx-table td {
  border-bottom: 1px solid var(--color-line);
  background: var(--color-surface);
}
.mx-table thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 10px 12px;
  background: var(--color-surface-page);
  font-size: var(--font-size-small);
  font-weight: 600;
  color: var(--color-text-subtle);
  text-align: left;
  vertical-align: bottom;
}
.mx-first {
  position: sticky;
  left: 0;
  z-index: 2;
  min-width: 240px;
  max-width: 320px;
  padding: 8px 16px !important;
  text-align: left;
  font-weight: 400;
  border-right: 1px solid var(--color-line);
}
.mx-table thead .mx-first {
  z-index: 3;
}
.mx-role {
  min-width: 112px;
  text-align: center !important;
}
.mx-role__name {
  display: block;
  color: var(--color-text-strong);
}
.mx-role__code {
  display: block;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  font-weight: 400;
}
.mx-group th,
.mx-group td {
  background: var(--color-surface-page);
}
.mx-name {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.mx-group .mx-name__text {
  font-weight: 600;
  color: var(--color-text-strong);
}
.mx-name--sub {
  padding-left: 32px;
  color: var(--color-text-strong);
}
.mx-off {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  font-size: 12px;
  color: var(--color-text-subtle);
}
.mx-cell {
  text-align: center;
  padding: 2px 8px;
}
.mx-cell :deep(.v-selection-control) {
  justify-content: center;
}
.mx-table td.mx-cell--changed {
  background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface));
}
.mx-table tbody tr:last-child td,
.mx-table tbody tr:last-child th {
  border-bottom: 1px solid var(--color-line);
}
.mx-bar {
  position: sticky;
  bottom: 0;
  z-index: 4;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px 12px;
  padding: 12px 16px;
  border-top: 1px solid var(--color-line);
  background: var(--color-surface);
}
.mx-bar__text {
  margin-right: auto;
  font-weight: 600;
  color: var(--color-text-strong);
}

@media (max-width: 599px) {
  .mx-card__toolbar {
    padding: 12px;
  }
  .mx-card__search {
    flex: 1 1 100%;
  }
  .mx-first {
    min-width: 170px;
  }
  .mx-name--sub {
    padding-left: 12px;
  }
  .mx-bar {
    padding: 8px 12px;
  }
  .mx-bar__text {
    flex: 1 1 100%;
  }
  .mx-bar .v-btn {
    flex: 1;
  }
}
</style>
