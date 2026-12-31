<template>
  <!-- Adds a role to a system or edits one; call openNew(nextOrder) or openEdit(role, userCount) -->
  <v-dialog v-model="open" max-width="560">
    <v-card rounded="lg">
      <v-card-title class="role-dialog__head">
        <span>{{ role ? $t("editRole") : $t("addRole") }}</span>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </v-card-title>
      <v-divider />

      <v-card-text class="role-dialog__body">
        <v-form id="role-form" ref="myForm" @submit.prevent="onSave">
          <div class="role-dialog__grid">
            <v-text-field
              v-model="code"
              class="role-dialog__wide"
              :label="$t('roleCode')"
              :hint="codeLocked ? $t('roleCodeLocked') : $t('roleCodeHint')"
              persistent-hint
              placeholder="ADMIN"
              :readonly="codeLocked"
              :rules="[(v) => $textFieldRule(v), (v) => /^[A-Z][A-Z0-9_-]*$/.test(v ?? '') || $t('roleCodeFormat')]"
              v-bind="FIELD"
              @update:model-value="code = (code ?? '').toUpperCase().replace(/\s+/g, '_')"
            />
            <v-text-field
              v-model.trim="nameLa"
              :label="$t('nameLa')"
              :rules="[(v) => $textFieldRule(v)]"
              v-bind="FIELD"
            />
            <v-text-field v-model.trim="nameEn" :label="$t('nameEn')" v-bind="FIELD" />
            <v-number-input
              v-model="order"
              :label="$t('order')"
              :min="1"
              :rules="[(v) => (v != null && v !== '' && Number(v) >= 1) || $t('orderRequired')]"
              control-variant="split"
              v-bind="FIELD"
            />
            <div class="role-dialog__switch">
              <v-switch
                v-model="isDefault"
                color="primary"
                inset
                density="compact"
                persistent-hint
                :hint="replacesName ? $t('replacesDefaultRole', { name: replacesName }) : $t('defaultRoleHint')"
                :label="$t('defaultRole')"
                :class="{ 'role-dialog__switch--warn': replacesName }"
              />
            </div>
          </div>
        </v-form>
      </v-card-text>

      <v-divider />
      <v-card-actions class="px-4 py-3">
        <v-spacer />
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" type="submit" form="role-form">{{ $t("Save") }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

// defaultRole: the system's current default role, shown when this one would take its place
const props = defineProps<{ projectId: string; defaultRole?: RoleModel | null }>();
// After the save is confirmed; the page reloads its roles
const emit = defineEmits<{ saved: [] }>();

const nuxtApp: any = useNuxtApp();
const roleStore = useRoleStore();

const FIELD = { variant: "outlined", density: "comfortable", rounded: "lg", color: "primary" } as const;

const open = ref(false);
const role = ref<RoleModel | null>(null);
const myForm = ref();
const code = ref("");
const nameLa = ref("");
const nameEn = ref("");
const order = ref(1);
const isDefault = ref(false);
// A role that users already have keeps its code; other systems check codes like ADMIN
const codeLocked = ref(false);

const { locale } = useI18n();
const replacesName = computed(() => {
  const d = props.defaultRole;
  if (!isDefault.value || !d || d.ROLE_ID == role.value?.ROLE_ID) return "";
  return locale.value == "en" ? d.ROLE_NAME_EN || d.ROLE_NAME_LA : d.ROLE_NAME_LA;
});

const openNew = (nextOrder = 1) => {
  role.value = null;
  code.value = "";
  nameLa.value = "";
  nameEn.value = "";
  order.value = nextOrder;
  isDefault.value = false;
  codeLocked.value = false;
  open.value = true;
};

const openEdit = (item: RoleModel, userCount = 0) => {
  role.value = item;
  code.value = item.ROLE_CODE ?? "";
  nameLa.value = item.ROLE_NAME_LA ?? "";
  nameEn.value = item.ROLE_NAME_EN ?? "";
  order.value = Number(item.ROLE_ORDER) || 1;
  isDefault.value = item.IS_DEFAULT == 1;
  codeLocked.value = userCount > 0;
  open.value = true;
};

defineExpose({ openNew, openEdit });

const onSave = async () => {
  const { valid } = await myForm.value.validate();
  if (!valid) return;
  nuxtApp.$openLoading();
  const result: ResponseModel = await roleStore.acInsertRole({
    role_id: role.value?.ROLE_ID,
    project_id: props.projectId,
    name_la: nameLa.value,
    name_en: nameEn.value,
    role_code: code.value,
    order: order.value,
    is_default: isDefault.value ? 1 : 0,
    action: role.value ? ACTION_CODE.UPDATE : ACTION_CODE.INSERT,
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
.role-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 16px;
  font-weight: 700;
}
.role-dialog__body {
  padding-top: 20px !important;
}
.role-dialog__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 12px;
}
.role-dialog__wide {
  grid-column: 1 / -1;
}
.role-dialog__switch {
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.role-dialog__switch :deep(.v-messages) {
  color: var(--color-text-subtle);
  opacity: 1;
}
/* Turning this on takes the default from another role */
.role-dialog__switch--warn :deep(.v-messages) {
  color: var(--color-text-strong);
  font-weight: 600;
}

@media (max-width: 599px) {
  .role-dialog__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
