<template>
  <!-- Finds employees by place, position or ID; shows each one's role in the project -->
  <v-dialog v-model="open">
    <v-row :justify="'center'">
      <v-col cols="12" lg="11">
        <v-card elevation="0" rounded="xl">
          <v-card-title class="text-center">
            <h4>{{ $t("searchEmployee") }}</h4>
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text class="overflow-auto" style="height: 80vh">
            <v-row class="ma-0">
              <v-col cols="12" md="3">
                <v-combobox
                  v-model="branchSelected"
                  :items="orgStore.getOrgList"
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                  aria-autocomplete="none"
                  item-title="BR_NAME"
                  item-value="BR_CODE"
                  :label="$t('branch')"
                  color="primary"
                  @update:model-value="
                    sectionSelected = null;
                    teamSelected = null;
                  "
                ></v-combobox>

                <v-combobox
                  v-model="sectionSelected"
                  :items="branchSelected ? branchSelected.SECTION_LIST : []"
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                  item-title="SEC_NAME"
                  item-value="SECTION_ID"
                  :label="$t('section')"
                  aria-autocomplete="none"
                  @update:model-value="teamSelected = null"
                  color="primary"
                ></v-combobox>

                <v-combobox
                  v-model="teamSelected"
                  :items="sectionSelected ? sectionSelected.TEAM_LIST : []"
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                  aria-autocomplete="none"
                  item-title="TEAM_NAME"
                  item-value="TEAM_ID"
                  :label="$t('team')"
                  color="primary"
                ></v-combobox>

                <v-combobox
                  v-model="positionSelected"
                  :items="orgStore.getPositionList"
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                  aria-autocomplete="none"
                  item-title="POS_NAME"
                  item-value="POS_ID"
                  :label="$t('position')"
                  color="primary"
                ></v-combobox>

                <v-text-field
                  v-model="txtSearchUserName"
                  color="text-secondary"
                  variant="outlined"
                  clearable
                  density="comfortable"
                  rounded="lg"
                  :label="$t('UserName')"
                  placeholder="CSE000,CSE000"
                ></v-text-field>
                <v-btn
                  color="primary"
                  variant="flat"
                  rounded="lg"
                  class="w-100"
                  @click="onLoadEmployee"
                >
                  <Icon name="ic:sharp-search" class="text-white mr-1" />
                  <span>{{ $t("Search") }}</span>
                </v-btn>
              </v-col>
              <v-col>
                <v-data-table
                  :search="txtSearchEmployee"
                  :headers="headers"
                  :items="employeeList"
                  class="rounded-xl custom-table-header"
                  density="comfortable"
                  :items-per-page-text="$t('itemShowing')"
                  :mobile="nuxtApp.$isMobile($vuetify, ['XS', 'SM', 'MD'])"
                >
                  <template v-slot:top="">
                    <v-row class="ma-0 mt-2" :align="'center'" justify="end">
                      <v-col cols="12" sm="6" md="4" lg="3"
                        ><v-text-field
                          v-model="txtSearchEmployee"
                          color="text-secondary"
                          prepend-inner-icon="mdi-magnify"
                          variant="outlined"
                          hide-details
                          clearable
                          density="compact"
                          rounded="lg"
                          :label="$t('Search')"
                          :placeholder="$t('Search')"
                        ></v-text-field
                      ></v-col>
                    </v-row>
                  </template>
                  <template v-slot:no-data>
                    <base-no-data></base-no-data>
                  </template>

                  <template v-slot:item.ROLE_NAME_LA="{ item }: any">
                    <div v-if="userRoleOf(item)">
                      <v-chip label @click="emit('edit', userRoleOf(item))">
                        <span class="text-primary">{{
                          userRoleOf(item).ROLE_NAME_LA
                        }}</span>
                      </v-chip>
                    </div>
                    <div v-else>
                      <v-btn
                        variant="tonal"
                        size="small"
                        color="success"
                        class="mx-1"
                        @click="emit('add', item)"
                      >
                        <Icon
                          name="fa7-regular:edit"
                          class="text-success mr-1"
                        />
                        <span>{{ $t("addRole") }}</span>
                      </v-btn>
                    </div>
                  </template>
                </v-data-table>
              </v-col>
            </v-row>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions>
            <v-spacer></v-spacer>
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
const open = defineModel<boolean>();
// The project's users, to show each employee's role
const props = defineProps<{ userRoles: UserRoleModel[] }>();
const emit = defineEmits<{ edit: [userRole: any]; add: [employee: EmployeeModel] }>();

const nuxtApp: any = useNuxtApp();
const orgStore = useOrgStore();
const employeeStore = useEmployeeStore();

const branchSelected = ref();
const sectionSelected = ref();
const teamSelected = ref();
const positionSelected = ref();
const txtSearchUserName = ref("");
const txtSearchEmployee = ref("");
const employeeList = ref<EmployeeModel[]>([]);

const headers: any = [
  { title: nuxtApp.$t("id"), key: "USER_NAME", align: "start" },
  { title: nuxtApp.$t("role"), key: "ROLE_NAME_LA", align: "start" },
  { title: nuxtApp.$t("name"), key: "FULL_NAME_LA", align: "start" },
  { title: nuxtApp.$t("position"), key: "POS_NAME", align: "start" },
  { title: nuxtApp.$t("branch"), key: "BR_NAME", align: "start" },
  { title: nuxtApp.$t("section"), key: "SEC_NAME", align: "start" },
  { title: nuxtApp.$t("team"), key: "TEAM_NAME", align: "start" },
  { title: "", sortable: false, align: "center", key: "ACTION" },
];

const userRoleOf = (emp: any): any =>
  props.userRoles.find(
    (el) => el.USER_NAME.toLowerCase() == emp.USER_NAME.toLowerCase()
  );

const onLoadEmployee = async () => {
  nuxtApp.$openLoading();
  await employeeStore.acGetEmployeeList({
    team_id: teamSelected.value ? teamSelected.value.TEAM_ID : "",
    section_id: sectionSelected.value ? sectionSelected.value.SECTION_ID : "",
    branch_code: branchSelected.value ? branchSelected.value.BR_CODE : "",
    pos_id: positionSelected.value ? positionSelected.value.POS_ID : "",
    user: txtSearchUserName.value,
  });
  employeeList.value = employeeStore.getEmployeeList;
  nuxtApp.$closeLoading();
};
</script>
