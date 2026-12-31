<template>
  <!-- Gives a role the menus of another role that it does not have yet. Adds only. -->
  <v-dialog v-model="open" max-width="560" scrollable :fullscreen="phone">
    <v-card rounded="lg" class="cp-dialog">
      <header class="cp-dialog__head">
        <h2 class="cp-dialog__title">{{ target ? $t("copyFromRoleTitle", { name: roleNameOf(target) }) : "" }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <div class="cp-dialog__pick">
        <v-select
          v-model="sourceId"
          :items="sourceItems"
          :label="$t('copySource')"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          color="primary"
          hide-details
        />
        <p class="cp-dialog__hint">{{ $t("copyAddOnly") }}</p>
      </div>
      <v-card-text class="cp-dialog__body">
        <template v-if="sourceId">
          <p v-if="toAdd.length == 0" class="cp-dialog__empty">{{ $t("copyNothing") }}</p>
          <template v-else>
            <p class="cp-dialog__count">{{ $t("copyWillAdd", { n: pageCount }, pageCount) }}</p>
            <div v-for="g in groups" :key="g.main.MENU_ID" class="cp-dialog__group">
              <p class="cp-dialog__group-name">
                <menu-icon :item="g.main" small />
                {{ nameOf(g.main) }}
              </p>
              <p v-for="m in g.subs" :key="m.MENU_ID" class="cp-dialog__row">
                <span>{{ nameOf(m) }}</span>
                <span class="cp-dialog__path">{{ m.PATH }}</span>
              </p>
            </div>
          </template>
        </template>
      </v-card-text>
      <footer class="cp-dialog__foot">
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :disabled="toAdd.length == 0" @click="onSave">
          {{ $t("copyConfirm", { n: pageCount }, pageCount) }}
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
const target = ref<RoleModel | null>(null);
const sourceId = ref<string | null>(null);

const en = computed(() => locale.value == "en");
const nameOf = (m: { MENU_NAME_LA?: string; MENU_NAME_EN?: string }) => (en.value ? m.MENU_NAME_EN || m.MENU_NAME_LA : m.MENU_NAME_LA) ?? "";
const roleNameOf = (r: RoleModel) => (en.value ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA);
const byOrder = (a: any, b: any) => (Number(a.MENU_ORDER) || 0) - (Number(b.MENU_ORDER) || 0);

const sourceItems = computed(() =>
  props.roles
    .filter((r) => String(r.ROLE_ID) != String(target.value?.ROLE_ID))
    .map((r) => ({ value: String(r.ROLE_ID), title: `${roleNameOf(r)} · ${r.ROLE_CODE}` }))
);
const menusOf = (roleId: any) => menuStore.roleMenuList.filter((x) => String(x.ROLE_ID) == String(roleId));
// The source role's menus that the target role does not have
const toAdd = computed(() => {
  if (!sourceId.value || !target.value) return [];
  const have = new Set(menusOf(target.value.ROLE_ID).map((x) => String(x.MENU_ID)));
  return menusOf(sourceId.value).filter((x) => !have.has(String(x.MENU_ID)));
});
const pageCount = computed(() => toAdd.value.filter((x) => x.TYPE != "M").length || toAdd.value.length);
const groups = computed(() => {
  const all = menuStore.getAllMenuList;
  const mainIds = [...new Set(toAdd.value.map((x) => String(x.TYPE == "M" ? x.MENU_ID : x.SUB_MENU_ID)))];
  return mainIds
    .map((id) => ({
      main: (all.find((x) => String(x.MENU_ID) == id) ?? toAdd.value.find((x) => String(x.MENU_ID) == id)) as any,
      subs: toAdd.value.filter((x) => String(x.SUB_MENU_ID) == id).sort(byOrder),
    }))
    .filter((g) => g.main)
    .sort((a, b) => byOrder(a.main, b.main));
});

const show = (role: RoleModel) => {
  target.value = role;
  sourceId.value = null;
  open.value = true;
};
defineExpose({ show });

const onSave = async () => {
  if (!target.value || toAdd.value.length == 0) return;
  nuxtApp.$openLoading();
  const result = await menuStore.acInsertMenuRole({
    role_id: String(target.value.ROLE_ID),
    menu_id: toAdd.value.map((x) => x.MENU_ID).toString(),
    action: ACTION_CODE.INSERT,
  });
  nuxtApp.$closeLoading();
  if (result.ERROR_CODE == "00") {
    nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(() => {
      open.value = false;
      emit("saved");
    });
  } else {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
  }
};
</script>

<style scoped>
.cp-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 8px 24px;
}
.cp-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.cp-dialog__pick {
  padding: 8px 24px 16px;
  border-bottom: 1px solid var(--color-line);
}
.cp-dialog__hint {
  margin-top: 8px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.cp-dialog__body {
  min-height: 200px;
  padding: 12px 24px !important;
}
.cp-dialog__empty {
  padding: 32px 16px;
  text-align: center;
  color: var(--color-text-subtle);
}
.cp-dialog__count {
  margin-bottom: 8px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.cp-dialog__group {
  border: 1px solid var(--color-line);
  border-radius: 8px;
  margin-bottom: 8px;
  overflow: hidden;
}
.cp-dialog__group-name {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: var(--color-surface-page);
  font-weight: 600;
  color: var(--color-text-strong);
}
.cp-dialog__row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2px 12px;
  padding: 8px 12px 8px 44px;
  border-top: 1px solid var(--color-line);
}
.cp-dialog__path {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.cp-dialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--color-line);
}

@media (max-width: 599px) {
  .cp-dialog__head {
    padding: 12px 8px 4px 16px;
  }
  .cp-dialog__pick,
  .cp-dialog__body {
    padding-left: 16px !important;
    padding-right: 16px !important;
  }
  .cp-dialog__row {
    padding-left: 12px;
  }
}
</style>
