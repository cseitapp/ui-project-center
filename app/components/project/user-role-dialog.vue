<template>
  <!-- Gives an employee a role in the project, or changes it; call openNew(employee?) or openEdit(userRole) -->
  <v-dialog v-model="open">
    <v-row :justify="'center'">
      <v-col cols="12" sm="6" md="4">
        <v-card elevation="0" rounded="xl">
          <v-card-title class="text-center">
            <h4>{{ $t("addSystemUser") }}</h4>
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text>
            <v-row class="ma-0">
              <v-text-field
                v-model="txtSearchUserName"
                :label="$t('employeeId')"
                :placeholder="$t('searchEmployeeIdHint')"
                persistent-hint
                rounded="lg"
                variant="outlined"
                density="comfortable"
                class="py-1"
                @keyup.enter="onSearchEmployeeByID"
              ></v-text-field>
              <v-btn
                color="primary"
                variant="flat"
                rounded="lg"
                class="ma-2"
                @click="onSearchEmployeeByID"
              >
                <Icon name="ic:sharp-search" class="text-white mr-1" />
                <span>{{ $t("Search") }}</span>
              </v-btn>
            </v-row>

            <div v-if="employeeSelected" class="mb-4">
              <div class="mb-2">
                <base-avatar
                  :picture="employeeSelected?.PICTURE"
                  size="100"
                  class="ml-2"
                />
              </div>
              <v-row class="ma-0"
                ><v-chip label :color="'primary'"
                  ><b>{{ employeeSelected?.USER_NAME }}</b></v-chip
                >
                <div class="px-2">
                  <p>{{ employeeSelected?.FULL_NAME_LA }}</p>
                  <p>{{ employeeSelected?.FULL_NAME_EN }}</p>
                </div></v-row
              >
              <org-employee-details :employee="employeeSelected" class="mt-4" />
            </div>
            <v-combobox
              v-model="roleSelected"
              :items="roleStore.getRoleList"
              density="comfortable"
              rounded="lg"
              aria-autocomplete="off"
              item-title="ROLE_NAME_LA"
              item-value="ROLE_ID"
              :label="$t('systemRole')"
              color="primary"
              variant="outlined"
            ></v-combobox>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="success" variant="tonal" rounded="lg" @click="onSave">
              <Icon name="material-symbols:save-rounded" class="text-success" />
              <span>{{ $t("Save") }}</span>
            </v-btn>

            <v-btn
              color="error"
              variant="tonal"
              rounded="lg"
              @click="open = false"
            >
              <Icon name="mingcute:close-fill" class="text-error" />
              <span>{{ $t("Cancel") }}</span>
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-dialog>
</template>

<script setup lang="ts">
// After the save is confirmed; the page reloads its users
const emit = defineEmits(["saved"]);

const nuxtApp: any = useNuxtApp();
const roleStore = useRoleStore();
const employeeStore = useEmployeeStore();

const open = ref(false);
const action = ref(ACTION_CODE.INSERT);
const userRoleSelected = ref<UserRoleModel>();
const employeeSelected = ref<EmployeeModel | null>();
const roleSelected = ref<RoleModel>();
const txtSearchUserName = ref("");

// Nothing of a user edited before may stay in the form
const openNew = (employee?: EmployeeModel) => {
  userRoleSelected.value = undefined;
  employeeSelected.value = employee ?? null;
  roleSelected.value = undefined;
  txtSearchUserName.value = "";
  action.value = ACTION_CODE.INSERT;
  open.value = true;
};

const openEdit = async (item: UserRoleModel) => {
  userRoleSelected.value = item;
  action.value = ACTION_CODE.UPDATE;
  txtSearchUserName.value = item.USER_NAME;
  const role = roleStore.getRoleList.find((el) => el.ROLE_ID == item.ROLE_ID);
  if (role) {
    roleSelected.value = role;
    await onSearchEmployeeByID();
    open.value = true;
  } else {
    nuxtApp.$openAlert("E", "No Role data");
  }
};

defineExpose({ openNew, openEdit });

const onSearchEmployeeByID = async () => {
  employeeSelected.value = null;
  if (txtSearchUserName.value.trim().length > 0) {
    nuxtApp.$openLoading();
    await employeeStore.acGetEmployeeList({
      user: txtSearchUserName.value.trim(),
    });
    if (employeeStore.getEmployeeList.length > 0) {
      employeeSelected.value = employeeStore.getEmployeeList[0];
    }
    nuxtApp.$closeLoading();
  }
};

const onSave = async () => {
  if (!employeeSelected.value?.USER_NAME || !roleSelected.value?.ROLE_ID) {
    nuxtApp.$openAlert("W", nuxtApp.$t("PleaseSelectData"));
    return;
  }
  nuxtApp.$openLoading();
  const result = await roleStore.acInsertUserRole({
    id: userRoleSelected.value?.ID,
    user_name: employeeSelected.value?.USER_NAME,
    role_id: roleSelected.value?.ROLE_ID,
    action: action.value,
  });
  nuxtApp.$closeLoading();
  if (result.ERROR_CODE == "00") {
    nuxtApp
      .$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC)
      .then(() => {
        open.value = false;
        emit("saved");
      });
  } else {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
  }
};
</script>
