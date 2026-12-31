<template>
  <!-- The menus one user of the system really gets: their role's menus plus their personal menus -->
  <div class="pv">
    <div v-if="props.users.length == 0" class="pv-card pv-empty">
      <Icon name="material-symbols:group-outline-rounded" size="2.5rem" class="pv-empty__icon" />
      <p class="pv-empty__title">{{ $t("noUserYet") }}</p>
    </div>
    <template v-else>
      <div class="pv-pick">
        <v-autocomplete
          v-model="user"
          class="pv-pick__field"
          :items="userItems"
          :label="$t('selectUser')"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          color="primary"
          hide-details
          clearable
        />
        <p class="pv-pick__hint">{{ $t("previewHint") }}</p>
      </div>

      <section v-if="person" class="pv-card">
        <header class="pv-head">
          <base-avatar :picture="person.PICTURE" size="40" />
          <div class="pv-head__text">
            <h2 class="pv-head__title">{{ $t("previewTitle", { name: personName(person) }) }}</h2>
            <p class="pv-head__sub">
              <span class="pv-code">{{ person.USER_NAME }}</span>
              <template v-for="r in personRoles" :key="r"> · {{ $t("roleLabel", { name: r }) }}</template>
              · {{ $t("menuCount", { n: pageCount }, pageCount) }}
            </p>
          </div>
        </header>

        <p v-if="groups.length == 0" class="pv-none">{{ $t("previewNoMenu") }}</p>
        <div v-for="g in groups" :key="g.main.MENU_ID" class="pv-group">
          <div class="pv-group__head">
            <menu-icon :item="g.main" small />
            <span class="pv-group__name">
              {{ nameOf(g.main) }}
              <span v-if="!isOn(g.main)" class="pv-off">{{ $t("menuOff") }}</span>
            </span>
          </div>
          <div v-for="m in g.subs" :key="m.MENU_ID" :class="['pv-row', { 'pv-row--off': !isOn(m) }]">
            <menu-icon :item="m" small />
            <span class="pv-name">
              <span class="pv-name__main">
                {{ nameOf(m) }}
                <span v-if="!isOn(m)" class="pv-off">{{ $t("menuOff") }}</span>
              </span>
              <span class="pv-path">{{ m.PATH }}</span>
            </span>
            <span class="pv-sources">
              <span v-for="s in sourcesOf(m)" :key="s.key" :class="['pv-source', { 'pv-source--personal': s.personal }]">{{ s.label }}</span>
            </span>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const user = defineModel<string>({ default: "" });
const props = defineProps<{ users: UserRoleModel[]; roles: RoleModel[] }>();

const { t, locale } = useI18n();
const menuStore = useMenuStore();

const en = computed(() => locale.value == "en");
const up = (s: any) => String(s ?? "").toUpperCase();
const nameOf = (m: any) => (en.value ? m.MENU_NAME_EN || m.MENU_NAME_LA : m.MENU_NAME_LA) ?? "";
const personName = (u: UserRoleModel) => (en.value ? u.FULL_NAME_EN || u.FULL_NAME_LA : u.FULL_NAME_LA) || u.USER_NAME;
const roleNameOf = (r: RoleModel) => (en.value ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA);
const isOn = (m: { ENABLE: any }) => String(m.ENABLE) == "1";
const byOrder = (a: any, b: any) => (Number(a.MENU_ORDER) || 0) - (Number(b.MENU_ORDER) || 0);

// One choice per person, even when old data gives them more than one role here
const userItems = computed(() => {
  const seen = new Map<string, UserRoleModel>();
  for (const u of props.users) if (!seen.has(up(u.USER_NAME))) seen.set(up(u.USER_NAME), u);
  return [...seen.values()]
    .map((u) => ({ value: up(u.USER_NAME), title: `${personName(u)} · ${up(u.USER_NAME)}` }))
    .sort((a, b) => a.title.localeCompare(b.title));
});
const person = computed(() => props.users.find((u) => up(u.USER_NAME) == up(user.value)) ?? null);
const roleIds = computed(() => [...new Set(props.users.filter((u) => up(u.USER_NAME) == up(user.value)).map((u) => String(u.ROLE_ID)))]);
const personRoles = computed(() =>
  roleIds.value.map((id) => props.roles.find((r) => String(r.ROLE_ID) == id)).filter((r): r is RoleModel => !!r).map(roleNameOf)
);

// Every menu the person gets, once, with where it comes from (same merge as the API)
const merged = computed(() => {
  const out = new Map<string, { menu: any; roles: string[]; personal: boolean }>();
  for (const x of menuStore.roleMenuList) {
    if (!roleIds.value.includes(String(x.ROLE_ID))) continue;
    const k = String(x.MENU_ID);
    const e = out.get(k) ?? { menu: x, roles: [], personal: false };
    if (!e.roles.includes(String(x.ROLE_ID))) e.roles.push(String(x.ROLE_ID));
    out.set(k, e);
  }
  for (const x of menuStore.userMenuList) {
    if (up(x.USER_NAME) != up(user.value)) continue;
    const k = String(x.MENU_ID);
    const e = out.get(k) ?? { menu: x, roles: [], personal: false };
    e.personal = true;
    out.set(k, e);
  }
  return out;
});
const pageCount = computed(() => [...merged.value.values()].filter((e) => e.menu.TYPE != "M").length);
const groups = computed(() => {
  const all = menuStore.getAllMenuList;
  const entries = [...merged.value.values()].map((e) => e.menu);
  const mainIds = [...new Set(entries.map((x) => String(x.TYPE == "M" ? x.MENU_ID : x.SUB_MENU_ID)))];
  return mainIds
    .map((id) => ({
      main: all.find((x) => String(x.MENU_ID) == id) ?? entries.find((x) => String(x.MENU_ID) == id),
      subs: entries.filter((x) => x.TYPE != "M" && String(x.SUB_MENU_ID) == id).sort(byOrder),
    }))
    .filter((g) => g.main)
    .sort((a, b) => byOrder(a.main, b.main));
});
const sourcesOf = (m: any) => {
  const e = merged.value.get(String(m.MENU_ID));
  if (!e) return [];
  const list = e.roles.map((id) => {
    const r = props.roles.find((x) => String(x.ROLE_ID) == id);
    return { key: "r" + id, label: t("previewFromRole", { name: r ? roleNameOf(r) : id }), personal: false };
  });
  if (e.personal) list.push({ key: "p", label: t("previewFromPersonal"), personal: true });
  return list;
};
</script>

<style scoped>
.pv-card {
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface);
  overflow: hidden;
}
.pv-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
}
.pv-empty__icon {
  color: var(--color-line-strong);
  margin-bottom: 8px;
}
.pv-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.pv-pick {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  margin-bottom: 16px;
}
.pv-pick__field {
  flex: 0 1 420px;
  min-width: 260px;
  background: var(--color-surface);
}
.pv-pick__hint {
  flex: 1 1 280px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.pv-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.pv-head__text {
  min-width: 0;
}
.pv-head__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.pv-head__sub {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.pv-code,
.pv-path {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.pv-none {
  padding: 32px 16px;
  text-align: center;
  color: var(--color-text-subtle);
}
.pv-group + .pv-group {
  border-top: 1px solid var(--color-line);
}
.pv-group__head {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 0 16px;
  background: var(--color-surface-page);
}
.pv-group__name {
  font-weight: 600;
  color: var(--color-text-strong);
}
.pv-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 52px;
  padding: 6px 16px 6px 40px;
  border-top: 1px solid var(--color-line);
}
.pv-row--off .pv-name__main {
  color: var(--color-text-subtle);
}
.pv-name {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
}
.pv-name__main {
  color: var(--color-text-strong);
}
.pv-off {
  display: inline-flex;
  align-items: center;
  height: 20px;
  margin-left: 6px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface-page);
  font-size: 12px;
  font-weight: 400;
  color: var(--color-text-subtle);
}
.pv-sources {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px;
}
.pv-source {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  font-size: 12px;
  color: var(--color-text-subtle);
  white-space: nowrap;
}
.pv-source--personal {
  border-color: transparent;
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
  color: var(--color-primary-dark);
  font-weight: 600;
}

@media (max-width: 599px) {
  .pv-pick__field {
    flex: 1 1 100%;
    min-width: 0;
  }
  .pv-row {
    flex-wrap: wrap;
    padding-left: 16px;
  }
  .pv-sources {
    flex: 1 1 100%;
    justify-content: flex-start;
    padding-left: 34px;
  }
}
</style>
