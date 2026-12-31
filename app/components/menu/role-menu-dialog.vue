<template>
  <!-- Picks menus to give a role, show(role), or one person, showUser(user | null) -->
  <v-dialog v-model="open" max-width="640" scrollable>
    <v-card rounded="lg">
      <v-card-title class="pick__head">
        <span>{{ title }}</span>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </v-card-title>
      <div v-if="mode == 'user' && pickUser" class="pick__search">
        <v-autocomplete
          v-model="userName"
          :items="userItems"
          :label="$t('selectUser')"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          color="primary"
          hide-details
          auto-select-first
        />
      </div>
      <p v-if="needsPerson" class="pick__note">{{ $t("choosePersonFirst") }}</p>
      <div v-else class="pick__search">
        <v-text-field
          v-model="txtSearch"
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
            <Icon name="material-symbols:search-rounded" size="1.25rem" class="pick__muted" />
          </template>
        </v-text-field>
      </div>
      <v-divider />

      <v-card-text v-if="!needsPerson" class="pick__body">
        <div v-if="groups.length == 0" class="pick__empty">{{ $t("noMenuFound") }}</div>
        <section v-for="g in groups" :key="g.main.MENU_ID" class="pick__group">
          <div class="pick__group-head">
            <v-checkbox
              v-if="!isGiven(g.main.MENU_ID)"
              :model-value="groupState(g) == 'all'"
              :indeterminate="groupState(g) == 'some'"
              color="primary"
              density="compact"
              hide-details
              :aria-label="$t('selectAll') + ': ' + nameOf(g.main)"
              @update:model-value="(v: any) => onSelectAll(g, !!v)"
            />
            <span v-else class="pick__given-icon" :title="givenLabel(g.main.MENU_ID)">
              <Icon name="material-symbols:check-rounded" />
            </span>
            <span class="pick__group-name">{{ nameOf(g.main) }}</span>
            <span v-if="isGiven(g.main.MENU_ID)" class="pick__given">{{ givenLabel(g.main.MENU_ID) }}</span>
          </div>

          <label
            v-for="item in g.subs"
            :key="item.MENU_ID"
            class="pick__row"
            :class="{ 'pick__row--given': isGiven(item.MENU_ID) }"
          >
            <v-checkbox
              v-if="!isGiven(item.MENU_ID)"
              v-model="selected"
              :value="item.MENU_ID"
              color="primary"
              density="compact"
              hide-details
              @update:model-value="onSelect(item)"
            />
            <span v-else class="pick__given-icon"><Icon name="material-symbols:check-rounded" /></span>
            <menu-icon :item="item" small />
            <span class="pick__name">
              <span>{{ nameOf(item) }}</span>
              <span class="pick__path">{{ item.PATH }}</span>
            </span>
            <span v-if="isGiven(item.MENU_ID)" class="pick__given">{{ givenLabel(item.MENU_ID) }}</span>
          </label>
        </section>
      </v-card-text>

      <v-divider />
      <v-card-actions class="px-4 py-3">
        <v-spacer />
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn
          color="primary"
          variant="flat"
          rounded="lg"
          class="text-none"
          :disabled="selected.length == 0 || (mode == 'user' && !userName)"
          @click="onSave"
        >
          {{ $t("saveCount", { n: selected.length }) }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

// projectId: needed for personal menus
const props = defineProps<{ projectId?: string }>();
// After the save is confirmed; the page reloads the role or personal menus
const emit = defineEmits<{ saved: [userName?: string] }>();

const nuxtApp: any = useNuxtApp();
const { locale } = useI18n();
const menuStore = useMenuStore();
const roleStore = useRoleStore();

const open = ref(false);
const mode = ref<"role" | "user">("role");
const role = ref<RoleModel | null>(null);
// Personal menus: the person, and whether they are picked here
const userName = ref<string | null>(null);
const pickUser = ref(false);
// The menus the role already has
const given = ref<MenuModel[]>([]);
const selected = ref<string[]>([]);
const txtSearch = ref("");

const en = computed(() => locale.value == "en");
const nameOf = (m: { MENU_NAME_LA?: string | null; MENU_NAME_EN?: string | null }) =>
  (en.value ? m.MENU_NAME_EN || m.MENU_NAME_LA : m.MENU_NAME_LA) ?? "";
const roleName = computed(() =>
  role.value ? (en.value ? role.value.ROLE_NAME_EN || role.value.ROLE_NAME_LA : role.value.ROLE_NAME_LA) : ""
);
const people = computed(() => roleStore.getUserRoleList);
// USER_ROLE may hold any case; MENU_USER keeps names in upper case
const upper = (v: unknown) => String(v ?? "").toUpperCase();
const person = computed(() => people.value.find((u) => upper(u.USER_NAME) == userName.value) ?? null);
const personName = (u: UserRoleModel) => (en.value ? u.FULL_NAME_EN || u.FULL_NAME_LA : u.FULL_NAME_LA);
const userItems = computed(() =>
  people.value.map((u) => ({ value: upper(u.USER_NAME), title: `${personName(u)} · ${upper(u.USER_NAME)}` }))
);
const title = computed(() =>
  mode.value == "role"
    ? nuxtApp.$t("pickMenusFor", { name: roleName.value })
    : person.value
      ? nuxtApp.$t("pickMenusFor", { name: personName(person.value) })
      : nuxtApp.$t("addPersonalMenu")
);

// For a person: menus from their role, and personal menus they already have
const fromRole = computed(() =>
  mode.value == "user" && person.value
    ? menuStore.roleMenuList.filter((el) => String(el.ROLE_ID) == String(person.value!.ROLE_ID))
    : []
);
const personal = computed(() =>
  mode.value == "user" && userName.value
    ? menuStore.userMenuList.filter((el) => el.USER_NAME == userName.value)
    : []
);
const isFromRole = (menuId: any) => fromRole.value.some((el) => el.MENU_ID == menuId);
const isGiven = (menuId: any) =>
  mode.value == "role"
    ? given.value.some((el) => el.MENU_ID == menuId)
    : isFromRole(menuId) || personal.value.some((el) => el.MENU_ID == menuId);
const givenLabel = (menuId: any) =>
  mode.value == "user" && isFromRole(menuId) ? nuxtApp.$t("fromRole") : nuxtApp.$t("added");
// In person mode the menus show once the person is chosen: what they have depends on it
const needsPerson = computed(() => mode.value == "user" && !userName.value);
// A different person means different menus already given
watch(userName, () => (selected.value = []));
const byOrder = (a: AllMenuModel, b: AllMenuModel) => (Number(a.MENU_ORDER) || 0) - (Number(b.MENU_ORDER) || 0);

const groups = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  const all = menuStore.getAllMenuList;
  const hit = (m: AllMenuModel) =>
    !q || [m.MENU_NAME_LA, m.MENU_NAME_EN, m.PATH].some((v) => (v ?? "").toLowerCase().includes(q));
  return all
    .filter((m) => m.TYPE == "M")
    .sort(byOrder)
    .map((main) => {
      const subs = all.filter((s) => s.SUB_MENU_ID == main.MENU_ID).sort(byOrder);
      return { main, subs: hit(main) ? subs : subs.filter(hit), shown: hit(main) || subs.some(hit) };
    })
    .filter((g) => g.shown);
});

const show = (r: RoleModel) => {
  mode.value = "role";
  role.value = r;
  given.value = menuStore.roleMenuList.filter((el) => el.ROLE_ID == r.ROLE_ID);
  selected.value = [];
  txtSearch.value = "";
  open.value = true;
};

// user null: pick the person in the dialog
const showUser = (user: string | null) => {
  mode.value = "user";
  role.value = null;
  given.value = [];
  userName.value = user ? upper(user) : null;
  pickUser.value = !user;
  selected.value = [];
  txtSearch.value = "";
  open.value = true;
};

defineExpose({ show, showUser });

type Group = { main: AllMenuModel; subs: AllMenuModel[] };
const pickable = (g: Group) => g.subs.filter((s) => !isGiven(s.MENU_ID));
const groupState = (g: Group) => {
  const p = pickable(g);
  const n = p.filter((s) => selected.value.includes(s.MENU_ID)).length;
  if (selected.value.includes(g.main.MENU_ID) && n == p.length) return "all";
  return n > 0 || selected.value.includes(g.main.MENU_ID) ? "some" : "none";
};

const setPicked = (id: string, on: boolean) => {
  const has = selected.value.includes(id);
  if (on && !has) selected.value = [...selected.value, id];
  if (!on && has) selected.value = selected.value.filter((x) => x != id);
};

// Ticking a main menu ticks or clears all its sub menus
const onSelectAll = (g: Group, on: boolean) => {
  setPicked(g.main.MENU_ID, on);
  pickable(g).forEach((s) => setPicked(s.MENU_ID, on));
};

// A main menu is ticked while any of its sub menus is, unless the role already has it
const onSelect = (item: AllMenuModel) => {
  const anyTicked = menuStore.getAllMenuList.some(
    (el) => el.SUB_MENU_ID == item.SUB_MENU_ID && selected.value.includes(el.MENU_ID)
  );
  if (!isGiven(item.SUB_MENU_ID)) setPicked(item.SUB_MENU_ID, anyTicked);
};

const onSave = async () => {
  const target = mode.value == "role" ? role.value : userName.value;
  if (!target || selected.value.length <= 0) {
    nuxtApp.$openAlert("W", nuxtApp.$t("pleaseSelectMenu"));
    return;
  }
  nuxtApp.$openLoading();
  const result =
    mode.value == "role"
      ? await menuStore.acInsertMenuRole({
          role_id: String(role.value!.ROLE_ID),
          menu_id: selected.value.toString(),
          action: ACTION_CODE.INSERT,
        })
      : await menuStore.acInsertMenuUser({
          project_id: props.projectId,
          user_name: userName.value,
          menu_id: selected.value.toString(),
          action: ACTION_CODE.INSERT,
        });
  nuxtApp.$closeLoading();
  if (result.ERROR_CODE == "00") {
    nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(() => {
      open.value = false;
      emit("saved", mode.value == "user" ? userName.value ?? undefined : undefined);
    });
  } else {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
  }
};
</script>

<style scoped>
.pick__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 16px;
  font-weight: 700;
}
.pick__search {
  padding: 0 16px 12px;
}
.pick__note {
  margin: 0 16px 16px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--color-surface-page);
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.pick__muted {
  color: var(--color-text-subtle);
}
.pick__body {
  padding: 8px 16px 16px !important;
  max-height: 60vh;
}
.pick__empty {
  padding: 32px 0;
  text-align: center;
  color: var(--color-text-subtle);
}
.pick__group + .pick__group {
  margin-top: 8px;
}
.pick__group-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 4px;
  border-bottom: 1px solid var(--color-line);
}
.pick__group-name {
  font-weight: 600;
  color: var(--color-text-strong);
}
.pick__row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 0 4px 0 28px;
  border-bottom: 1px solid var(--color-line);
  cursor: pointer;
}
.pick__row:hover {
  background: var(--color-surface-page);
}
.pick__row--given {
  cursor: default;
}
.pick__group-head :deep(.v-checkbox),
.pick__row :deep(.v-checkbox) {
  flex: 0 0 auto;
}
.pick__given-icon {
  display: inline-grid;
  place-items: center;
  width: 40px;
  color: var(--color-text-subtle);
}
.pick__name {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}
.pick__path {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pick__given {
  margin-left: auto;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
</style>
