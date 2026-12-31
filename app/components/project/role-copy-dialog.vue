<template>
  <!-- A new role with the code, names and every menu of another role. Users are not copied. -->
  <v-dialog v-model="open" max-width="560" scrollable :fullscreen="phone">
    <v-card rounded="lg" class="rc-dialog">
      <header class="rc-dialog__head">
        <h2 class="rc-dialog__title">{{ source ? $t("copyRoleTitle", { name: roleNameOf(source) }) : "" }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <v-card-text class="rc-dialog__body">
        <p v-if="source" class="rc-dialog__hint">
          {{ $t("copyRoleHint", { name: roleNameOf(source) }) }}
          {{ $t("menuCount", { n: pageCount }, pageCount) }}
        </p>
        <v-form ref="myForm" class="rc-dialog__form" @submit.prevent="onSave">
          <v-text-field
            v-model="code"
            class="rc-dialog__wide"
            :label="$t('roleCode')"
            :hint="$t('roleCodeHint')"
            persistent-hint
            :rules="[(v) => $textFieldRule(v), (v) => /^[A-Z][A-Z0-9_-]*$/.test(v ?? '') || $t('roleCodeFormat')]"
            v-bind="FIELD"
            @update:model-value="code = (code ?? '').toUpperCase().replace(/\s+/g, '_')"
          />
          <v-text-field v-model.trim="nameLa" :label="$t('nameLa')" :rules="[(v) => $textFieldRule(v)]" v-bind="FIELD" />
          <v-text-field v-model.trim="nameEn" :label="$t('nameEn')" v-bind="FIELD" />
          <v-number-input
            v-model="order"
            :label="$t('order')"
            :min="1"
            :rules="[(v) => (v != null && v !== '' && Number(v) >= 1) || $t('orderRequired')]"
            control-variant="split"
            v-bind="FIELD"
          />
        </v-form>
      </v-card-text>
      <footer class="rc-dialog__foot">
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" @click="onSave">{{ $t("copyRole") }}</v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const props = defineProps<{ projectId: string; roles: RoleModel[] }>();
const emit = defineEmits<{ saved: [] }>();

const nuxtApp: any = useNuxtApp();
const { t, locale } = useI18n();
const { xs: phone } = useDisplay();
const roleStore = useRoleStore();
const menuStore = useMenuStore();

const FIELD = { variant: "outlined", density: "comfortable", rounded: "lg", color: "primary" } as const;

const open = ref(false);
const source = ref<RoleModel | null>(null);
const myForm = ref();
const code = ref("");
const nameLa = ref("");
const nameEn = ref("");
const order = ref(1);

const roleNameOf = (r: RoleModel) => (locale.value == "en" ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA);
const sourceMenus = computed(() =>
  menuStore.roleMenuList.filter((x) => String(x.ROLE_ID) == String(source.value?.ROLE_ID))
);
const pageCount = computed(() => sourceMenus.value.filter((x) => x.TYPE != "M").length);

// A code no role of this system has yet: CODE_COPY, CODE_COPY2, ...
const freeCode = (base: string) => {
  const taken = new Set(props.roles.map((r) => r.ROLE_CODE));
  let c = `${base}_COPY`;
  for (let i = 2; taken.has(c); i++) c = `${base}_COPY${i}`;
  return c;
};
const withSuffix = (name: string) => (name ? `${name} ${t("copySuffix")}` : "");

const show = (r: RoleModel) => {
  source.value = r;
  code.value = freeCode(r.ROLE_CODE ?? "ROLE");
  nameLa.value = withSuffix(r.ROLE_NAME_LA ?? "");
  nameEn.value = withSuffix(r.ROLE_NAME_EN ?? "");
  order.value = Math.max(0, ...props.roles.map((x) => Number(x.ROLE_ORDER) || 0)) + 1;
  open.value = true;
};
defineExpose({ show });

const onSave = async () => {
  const { valid } = await myForm.value.validate();
  if (!valid || !source.value) return;
  const menuIds = sourceMenus.value.map((x) => x.MENU_ID);
  const newCode = code.value;
  nuxtApp.$openLoading();
  const result: ResponseModel = await roleStore.acInsertRole({
    project_id: props.projectId,
    name_la: nameLa.value,
    name_en: nameEn.value,
    role_code: newCode,
    order: order.value,
    is_default: 0,
    action: ACTION_CODE.INSERT,
  });
  if (result.ERROR_CODE != "00") {
    nuxtApp.$closeLoading();
    return nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
  }
  // INSERT_ROLES does not answer the new ID: codes are unique per system, so find it by code
  let note = "";
  if (menuIds.length) {
    await roleStore.acGetRoleList({ project_id: props.projectId });
    const made = roleStore.getRoleList.find((r) => r.ROLE_CODE == newCode);
    if (!made) note = t("copyRoleNotFound", { code: newCode });
    else {
      const res: ResponseModel = await menuStore.acInsertMenuRole({
        role_id: made.ROLE_ID,
        menu_id: menuIds.toString(),
        action: ACTION_CODE.INSERT,
      });
      if (res.ERROR_CODE != "00") note = t("copyRoleMenusFailed", { code: newCode, error: res.ERROR_CODE + ": " + res.ERROR_DESC });
    }
  }
  nuxtApp.$closeLoading();
  open.value = false;
  nuxtApp.$openAlert(note ? "E" : "S", note || result.ERROR_CODE + ": " + result.ERROR_DESC).then(() => emit("saved"));
};
</script>

<style scoped>
.rc-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 8px 24px;
}
.rc-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.rc-dialog__body {
  padding: 4px 24px 16px !important;
}
.rc-dialog__hint {
  margin-bottom: 16px;
  color: var(--color-text-subtle);
}
.rc-dialog__form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 16px;
}
.rc-dialog__wide {
  grid-column: 1 / -1;
}
.rc-dialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--color-line);
}

@media (max-width: 599px) {
  .rc-dialog__head {
    padding: 12px 8px 4px 16px;
  }
  .rc-dialog__body {
    padding-left: 16px !important;
    padding-right: 16px !important;
  }
  .rc-dialog__form {
    grid-template-columns: 1fr;
  }
}
</style>
