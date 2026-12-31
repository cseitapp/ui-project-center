<template>
  <!-- The roles that open one menu: tick or untick, then save. Opened from the role count on the menu settings page. -->
  <v-dialog v-model="open" max-width="480" scrollable :fullscreen="phone">
    <v-card rounded="lg" class="ra-dialog">
      <header class="ra-dialog__head">
        <div class="ra-dialog__heading">
          <h2 class="ra-dialog__title">{{ menu ? $t("rolesOfMenu", { name: nameOf(menu) }) : "" }}</h2>
          <p class="ra-dialog__hint">{{ $t("rolesOfMenuHint") }}</p>
        </div>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <v-card-text class="ra-dialog__body">
        <p v-if="props.roles.length == 0" class="ra-dialog__empty">{{ $t("noRoleYet") }}</p>
        <div v-for="r in props.roles" :key="r.ROLE_ID" class="ra-dialog__row">
          <v-checkbox v-model="ticked" :value="String(r.ROLE_ID)" color="primary" density="compact" hide-details>
            <template #label>
              <span class="ra-dialog__role">
                <span>{{ roleNameOf(r) }}</span>
                <span class="ra-dialog__code">{{ r.ROLE_CODE }}</span>
              </span>
            </template>
          </v-checkbox>
        </div>
      </v-card-text>
      <footer class="ra-dialog__foot">
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :disabled="!changed" @click="onSave">
          {{ $t("Save") }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const props = defineProps<{ roles: RoleModel[] }>();
const emit = defineEmits<{ saved: [] }>();

const nuxtApp: any = useNuxtApp();
const { locale } = useI18n();
const { xs: phone } = useDisplay();
const menuStore = useMenuStore();

const open = ref(false);
const menu = ref<AllMenuModel | null>(null);
const before = ref<string[]>([]);
const ticked = ref<string[]>([]);

const en = computed(() => locale.value == "en");
const nameOf = (m: AllMenuModel) => (en.value ? m.MENU_NAME_EN || m.MENU_NAME_LA : m.MENU_NAME_LA) ?? "";
const roleNameOf = (r: RoleModel) => (en.value ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA);
const menusOfRole = (roleId: string) => menuStore.roleMenuList.filter((x) => String(x.ROLE_ID) == roleId);

const added = computed(() => ticked.value.filter((id) => !before.value.includes(id)));
const removed = computed(() => before.value.filter((id) => !ticked.value.includes(id)));
const changed = computed(() => added.value.length + removed.value.length > 0);

const show = (m: AllMenuModel) => {
  menu.value = m;
  before.value = [...new Set(menuStore.roleMenuList.filter((x) => x.MENU_ID == m.MENU_ID).map((x) => String(x.ROLE_ID)))];
  ticked.value = [...before.value];
  open.value = true;
};
defineExpose({ show });

// One call per role; stops at the first refusal
const onSave = async () => {
  const m = menu.value;
  if (!m || !changed.value) return;
  const calls = [
    ...added.value.map((roleId) => ({ role_id: roleId, menu_id: additionOf(menusOfRole(roleId), m).toString(), action: ACTION_CODE.INSERT })),
    ...removed.value.map((roleId) => ({ role_id: roleId, menu_id: removalOf(menusOfRole(roleId), m.MENU_ID).toString(), action: ACTION_CODE.DELETE })),
  ].filter((c) => c.menu_id);
  nuxtApp.$openLoading();
  let result: ResponseModel | undefined;
  for (const body of calls) {
    result = await menuStore.acInsertMenuRole(body);
    if (result.ERROR_CODE != "00") break;
  }
  nuxtApp.$closeLoading();
  if (!result) return;
  // Reload after an error too: the roles before it are saved
  nuxtApp.$openAlert(result.ERROR_CODE == "00" ? "S" : "E", result.ERROR_CODE + ": " + result.ERROR_DESC).then(() => {
    if (result!.ERROR_CODE == "00") open.value = false;
    emit("saved");
  });
};
</script>

<style scoped>
.ra-dialog__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 12px 24px;
  border-bottom: 1px solid var(--color-line);
}
.ra-dialog__title {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--color-text-strong);
}
.ra-dialog__hint {
  margin-top: 4px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.ra-dialog__body {
  padding: 8px 12px !important;
}
.ra-dialog__empty {
  padding: 32px 16px;
  text-align: center;
  color: var(--color-text-subtle);
}
.ra-dialog__row {
  padding: 0 4px;
  border-radius: 8px;
}
.ra-dialog__row:hover {
  background: var(--color-surface-page);
}
.ra-dialog__role {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 10px;
  color: var(--color-text-strong);
}
.ra-dialog__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.ra-dialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--color-line);
}
</style>
