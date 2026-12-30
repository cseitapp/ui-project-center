<template>
  <!-- Gives an employee a role in the project, or changes it; call openNew(employee?) or openEdit(userRole) -->
  <v-dialog v-model="open" max-width="560">
    <v-card rounded="lg">
      <v-card-title class="role-form__head">
        <span>{{ isEdit ? $t("editRole") : $t("addUser") }}</span>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Cancel')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </v-card-title>
      <v-divider />

      <v-card-text class="role-form__body">
        <form v-if="!isEdit" class="role-form__search" @submit.prevent="onSearchEmployeeByID">
          <v-text-field
            v-model.trim="txtSearchUserName"
            :label="$t('employeeId')"
            placeholder="CSE000"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            color="primary"
            hide-details
            autofocus
          />
          <v-btn type="submit" variant="outlined" rounded="lg" height="48" class="text-none role-form__neutral">
            <Icon name="material-symbols:search-rounded" size="1.2rem" class="mr-1" />
            {{ $t("Search") }}
          </v-btn>
        </form>
        <p v-if="notFound" class="role-form__error" role="alert">
          {{ $t("employeeNotFound", { id: notFound }) }}
        </p>

        <div v-if="employeeSelected" class="employee-card">
          <base-avatar :picture="employeeSelected.PICTURE" size="48" />
          <div class="employee-card__text">
            <span class="employee-card__name">{{ employeeName }}</span>
            <span class="employee-card__code">{{ employeeSelected.USER_NAME }}</span>
            <span class="employee-card__meta">{{ employeePlace }}</span>
          </div>
        </div>

        <v-select
          v-model="roleId"
          :items="roleItems"
          :label="$t('systemRole')"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          color="primary"
          hide-details
          class="mt-5"
        />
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
          :disabled="!employeeSelected || !roleId"
          @click="onSave"
        >
          {{ $t("Save") }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

// After the save is confirmed; the page reloads its users
const emit = defineEmits(["saved"]);

const nuxtApp: any = useNuxtApp();
const { locale } = useI18n();
const roleStore = useRoleStore();
const employeeStore = useEmployeeStore();

const open = ref(false);
const action = ref(ACTION_CODE.INSERT);
const userRoleSelected = ref<UserRoleModel>();
const employeeSelected = ref<EmployeeModel | null>(null);
const roleId = ref<string | null>(null);
const txtSearchUserName = ref("");
const notFound = ref("");

const isEdit = computed(() => action.value == ACTION_CODE.UPDATE);
const en = computed(() => locale.value == "en");
const roleItems = computed(() =>
  roleStore.getRoleList.map((r) => ({
    value: String(r.ROLE_ID),
    title: en.value ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA,
  }))
);
const employeeName = computed(() => {
  const e = employeeSelected.value;
  return e ? (en.value ? e.FULL_NAME_EN || e.FULL_NAME_LA : e.FULL_NAME_LA) : "";
});
const employeePlace = computed(() => {
  const e = employeeSelected.value;
  if (!e) return "";
  const pos = en.value ? e.POS_NAME_EN || e.POS_NAME : e.POS_NAME;
  const sec = en.value ? e.SEC_NAME_EN || e.SEC_NAME : e.SEC_NAME;
  return [pos, e.TEAM_NAME, sec].filter(Boolean).join(" · ");
});

// Nothing of a user edited before may stay in the form
const openNew = (employee?: EmployeeModel) => {
  userRoleSelected.value = undefined;
  employeeSelected.value = employee ?? null;
  roleId.value = null;
  txtSearchUserName.value = employee?.USER_NAME ?? "";
  notFound.value = "";
  action.value = ACTION_CODE.INSERT;
  open.value = true;
};

const openEdit = async (item: UserRoleModel) => {
  const role = roleStore.getRoleList.find((el) => el.ROLE_ID == item.ROLE_ID);
  if (!role) {
    nuxtApp.$openAlert("E", nuxtApp.$t("noRoleData"));
    return;
  }
  userRoleSelected.value = item;
  action.value = ACTION_CODE.UPDATE;
  roleId.value = String(role.ROLE_ID);
  txtSearchUserName.value = item.USER_NAME;
  notFound.value = "";
  await onSearchEmployeeByID();
  open.value = true;
};

defineExpose({ openNew, openEdit });

const onSearchEmployeeByID = async () => {
  employeeSelected.value = null;
  notFound.value = "";
  const id = txtSearchUserName.value.trim();
  if (!id) return;
  nuxtApp.$openLoading();
  await employeeStore.acGetEmployeeList({ user: id });
  nuxtApp.$closeLoading();
  if (employeeStore.getEmployeeList.length > 0) employeeSelected.value = employeeStore.getEmployeeList[0]!;
  else notFound.value = id;
};

const onSave = async () => {
  if (!employeeSelected.value?.USER_NAME || !roleId.value) {
    nuxtApp.$openAlert("W", nuxtApp.$t("PleaseSelectData"));
    return;
  }
  nuxtApp.$openLoading();
  const result = await roleStore.acInsertUserRole({
    id: userRoleSelected.value?.ID,
    user_name: employeeSelected.value.USER_NAME,
    role_id: roleId.value,
    action: action.value,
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
.role-form__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 16px;
  font-weight: 700;
}
.role-form__body {
  padding-top: 20px !important;
}
.role-form__search {
  display: flex;
  gap: 8px;
  align-items: center;
}
.role-form__neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.role-form__error {
  margin-top: 8px;
  font-size: var(--font-size-small);
  color: rgb(var(--v-theme-error));
}

.employee-card {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 16px;
  padding: 14px 16px;
  border: 1px solid var(--color-line);
  border-radius: 8px;
  background: var(--color-surface-page);
}
.employee-card__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.employee-card__name {
  font-weight: 600;
  color: var(--color-text-strong);
}
.employee-card__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.employee-card__meta {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
</style>
