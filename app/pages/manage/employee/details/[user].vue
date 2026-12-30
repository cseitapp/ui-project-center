<template>
  <v-container fluid>
    <v-row class="ma-0">
      <v-btn variant="text" @click="$router.back()">
        <div class="d-flex align-center">
          <Icon name="material-symbols:arrow-back-2" class="mr-1" />
          {{ $t("back") }}
        </div>
      </v-btn>
      <v-spacer></v-spacer>
    </v-row>

    <div class="py-2">
      <div v-if="orgUserSeleted" class="mb-4">
        <v-card elevation="0" rounded="lg">
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="8" md="10">
                <v-row class="ma-0" :align="'center'">
                  <div class="mb-2">
                    <div>
                      <base-avatar
                        :picture="orgUserSeleted?.PICTURE"
                        size="100"
                        class="ml-2"
                      />
                    </div>
                    <div class="pt-2 text-center">
                      <v-btn
                        color="success"
                        variant="tonal"
                        size="small"
                        @click="searchEmployeeModal = true"
                        ><Icon
                          name="material-symbols:new-label-outline-sharp"
                          class="mr-1 text-success"
                          size="1.2rem"
                        ></Icon
                        >{{ $t("chooseAnother") }}</v-btn
                      >
                    </div>
                  </div>
                  <v-col>
                    <v-row class="ma-0" :align="'center'">
                      <v-chip label :color="'primary'"
                        ><b>{{ orgUserSeleted?.USER_NAME }}</b></v-chip
                      >
                      <div class="px-2">
                        <p>{{ orgUserSeleted?.FULL_NAME_LA }}</p>
                        <p>{{ orgUserSeleted?.FULL_NAME_EN }}</p>
                      </div></v-row
                    >
                    <org-employee-details :employee="orgUserSeleted" />
                  </v-col>
                </v-row>
              </v-col>
              <v-col>
                <v-btn
                  v-for="view in orgViews"
                  color="secondary"
                  variant="tonal"
                  class="w-100 my-1"
                  @click="viewOrganization(view.type)"
                  ><Icon
                    :name="view.icon"
                    :class="['mr-1', view.color]"
                    size="1.2rem"
                  ></Icon
                  >{{ view.label }}</v-btn
                >
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </div>

      <div>
        <v-row>
          <v-col cols="12" lg="4">
            <org-section-header
              :title="$t('assignedBranches')"
              @add="addNewBranchModal = true"
            />
            <v-divider></v-divider>
            <div v-if="branchGroup.length <= 0" class="text-center">
              <base-no-data></base-no-data>
            </div>
            <div v-else>
              <v-card
                v-for="br in branchGroup"
                elevation="0"
                rounded="lg"
                class="my-2"
              >
                <v-card-text>
                  <v-row :align="'center'">
                    <v-col>
                      <p>{{ br.BR_NAME }}</p>
                      <p class="text-secondary">{{ br.BR_NAME_EN }}</p>
                    </v-col>
                    <base-delete-button
                      @click="onDeleteAssigned('BRANCH_ID', br.BRANCH_ID)"
                    />
                  </v-row>
                </v-card-text>
              </v-card>
            </div>

            <org-section-header
              :title="$t('assignedSections')"
              @add="addNewSectionModal = true"
            />
            <v-divider></v-divider>
            <div v-if="sectionGroup.length <= 0" class="text-center">
              <base-no-data></base-no-data>
            </div>
            <div v-else>
              <div v-for="br in sectionGroup">
                <div class="pt-2">
                  <p>- {{ br.BR_NAME }}</p>
                </div>
                <v-card
                  v-for="sec in br.SECTION_LIST"
                  elevation="0"
                  rounded="lg"
                  class="my-2"
                >
                  <v-card-text>
                    <v-row :align="'center'">
                      <v-col>
                        <p>{{ sec.SEC_NAME }}</p>
                        <p class="text-secondary">{{ sec.SEC_NAME_EN }}</p>
                      </v-col>
                      <base-delete-button
                        @click="onDeleteAssigned('SECTION_ID', sec.SECTION_ID)"
                      />
                    </v-row>
                  </v-card-text>
                </v-card>
              </div>
            </div>

            <org-section-header
              :title="$t('assignedTeams')"
              @add="addNewTeamModal = true"
            />
            <v-divider></v-divider>
            <div v-if="teamGroup.length <= 0" class="text-center">
              <base-no-data></base-no-data>
            </div>
            <div v-else>
              <div v-for="br in teamGroup">
                <div class="pt-2">
                  <p>- {{ br.BR_NAME }}</p>
                </div>
                <div v-for="sec in br.SECTION_LIST">
                  <div class="pl-4 pt-2">
                    <p>- {{ sec.SEC_NAME }}</p>
                  </div>
                  <v-card
                    v-for="team in sec.TEAM_LIST"
                    elevation="0"
                    rounded="lg"
                    class="my-2"
                  >
                    <v-card-text>
                      <v-row :align="'center'">
                        <v-col>
                          <p>{{ team.TEAM_NAME }}</p>
                          <p class="text-secondary">{{ team.TEAM_NAME }}</p>
                        </v-col>
                        <base-delete-button
                          @click="onDeleteAssigned('TEAM_ID', team.TEAM_ID)"
                        />
                      </v-row>
                    </v-card-text>
                  </v-card>
                </div>
              </div>
            </div>
          </v-col>
          <v-col cols="12" lg="4">
            <org-section-header
              :title="$t('empInfo')"
              @add="addNewEmployeeModal = true"
            />
            <v-divider></v-divider>
            <div v-if="employeeGroup.length <= 0" class="text-center">
              <base-no-data></base-no-data>
            </div>
            <div v-else>
              <v-card
                v-for="emp in employeeGroup"
                elevation="0"
                rounded="lg"
                class="my-2"
              >
                <v-card-text>
                  <org-employee-card :employee="emp">
                    <template #action>
                      <base-delete-button
                        @click="onDeleteAssigned('SP_USER', emp.USER_NAME)"
                      />
                    </template>
                  </org-employee-card>
                </v-card-text>
              </v-card>
            </div>
          </v-col>
          <v-col cols="12" lg="4">
            <org-section-header
              :title="$t('assignedPositions')"
              @add="onOpenAddNewPositionModal"
            />
            <v-divider></v-divider>
            <div v-if="positionGroup.length <= 0" class="text-center">
              <base-no-data></base-no-data>
            </div>
            <v-card
              v-for="pos in positionGroup"
              elevation="0"
              rounded="lg"
              class="my-2"
            >
              <v-card-text>
                <v-row :align="'center'">
                  <v-col>
                    <p>{{ pos.POS_NAME }}</p>
                    <p class="text-secondary">{{ pos.POS_NAME_EN }}</p>
                  </v-col>
                  <base-delete-button
                    @click="onDeleteAssigned('POS_ID', pos.POS_ID)"
                  />
                </v-row>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </div>
    </div>
  </v-container>

  <org-search-employee-dialog
    v-model="searchEmployeeModal"
    @select="onSelectEmployeeSearch"
  />
  <org-position-dialog
    v-model="addNewPositionModal"
    v-model:selected="addNewPositionSelected"
    :positions="addNewPositionList"
    :assigned="positionGroup"
    @save="onInsertSelected('pos_id', addNewPositionSelected)"
  />
  <org-add-employee-dialog
    v-model="addNewEmployeeModal"
    :assigned="employeeGroup"
    @add="(userName) => onInsertSelected('spacial_user', [userName])"
  />
  <org-team-dialog
    v-model="addNewTeamModal"
    v-model:selected="addNewTeamSelected"
    :org-list="orgList"
    :is-assigned="(id) => isAssignedHere('TEAM_ID', id)"
    @save="onInsertSelected('team_id', addNewTeamSelected)"
  />
  <org-section-dialog
    v-model="addNewSectionModal"
    v-model:selected="addNewSectionSelected"
    :org-list="orgList"
    :is-assigned="(id) => isAssignedHere('SECTION_ID', id)"
    @save="onInsertSelected('section_id', addNewSectionSelected)"
  />
  <org-branch-dialog
    v-model="addNewBranchModal"
    v-model:selected="addNewBranchSelected"
    :org-list="orgList"
    :is-assigned="(id) => isAssignedHere('BRANCH_ID', id)"
    @save="onInsertSelected('branch_id', addNewBranchSelected)"
  />
  <org-structure-dialog
    v-model="orgEmployeeModal"
    :employees="orgEmployeeList"
    :current="orgUserSeleted?.USER_NAME"
  />
</template>

<script setup lang="ts">
definePageMeta({
  layout: "custom",
  middleware: ["auth", "menu"],
  menuPath: "/manage/employee",
});

const nuxtApp: any = useNuxtApp();
const route: any = useRoute();

const loginStore = useLoginStore();
const orgStore = useOrgStore();
const employeeStore = useEmployeeStore();
const utilStore = useUtilStore();

const orgUserSeleted = ref<EmployeeModel>();
const branchGroup = ref<any[]>([]);
const sectionGroup = ref<any[]>([]);
const teamGroup = ref<any[]>([]);
const positionGroup = ref<PositionModel[]>([]);
const employeeGroup = ref<EmployeeModel[]>([]);
const orgList = ref<any>([]);

// Dialogs, and what is ticked in each pick dialog
const searchEmployeeModal = ref(false);
const addNewPositionModal = ref(false);
const addNewEmployeeModal = ref(false);
const addNewTeamModal = ref(false);
const addNewSectionModal = ref(false);
const addNewBranchModal = ref(false);
const orgEmployeeModal = ref(false);

const addNewPositionSelected = ref<any[]>([]);
const addNewTeamSelected = ref<any[]>([]);
const addNewSectionSelected = ref<any[]>([]);
const addNewBranchSelected = ref<any[]>([]);

const addNewPositionList = ref<PositionModel[]>([]);
const orgEmployeeList = ref<EmployeeModel[]>([]);

const orgViews = [
  { type: "ALL", label: nuxtApp.$t("viewWholeLine"), icon: "iconoir:network", color: "text-success" },
  { type: "UPPER", label: nuxtApp.$t("viewUpperLine"), icon: "ph:network-light", color: "text-warning" },
  { type: "DOWN", label: nuxtApp.$t("viewLowerLine"), icon: "ph:network-light", color: "text-error" },
];

onMounted(async () => {
  await orgStore.acGetOrganizationList({});
  orgList.value = orgStore.getOrgList;
  await onLoadOrgManagementDetail(route.params.user);
});

const onLoadOrgManagementDetail = async (user: string | null) => {
  nuxtApp.$openLoading();
  branchGroup.value = [];
  sectionGroup.value = [];
  teamGroup.value = [];
  positionGroup.value = [];
  employeeGroup.value = [];

  addNewPositionModal.value = false;
  addNewEmployeeModal.value = false;
  addNewTeamModal.value = false;
  addNewSectionModal.value = false;
  addNewBranchModal.value = false;

  addNewPositionSelected.value = [];
  addNewTeamSelected.value = [];
  addNewSectionSelected.value = [];
  addNewBranchSelected.value = [];

  await employeeStore.acGetEmployeeList({ user: user });
  const found = employeeStore.getEmployeeList;
  if (found.length <= 0) {
    nuxtApp.$openAlert("E", "No data found").then(() => {
      nuxtApp.$router.back();
    });
    nuxtApp.$closeLoading();
    return;
  }
  orgUserSeleted.value = found[0];

  await orgStore.acGetOrgManagementDetail({ user_name: user });
  const details = orgStore.getOrgManagementDetail;
  if (details.length <= 0) {
    nuxtApp.$closeLoading();
    return;
  }

  const ids = assignedIds(details);
  branchGroup.value = branchesOf(orgStore.getOrgList, ids.branchCodes);
  sectionGroup.value = sectionsOf(orgStore.getOrgList, ids.sectionIds);
  teamGroup.value = teamsOf(orgStore.getOrgList, ids.teamIds);

  if (ids.positionIds.length > 0) {
    await orgStore.acGetPositionList({ pos_id: ids.positionIds.toString() });
    positionGroup.value = orgStore.getPositionList;
  }
  if (ids.userNames.length > 0) {
    await employeeStore.acGetEmployeeList({ user: ids.userNames.toString() });
    employeeGroup.value = employeeStore.getEmployeeList;
  }
  nuxtApp.$closeLoading();
};

const isAssignedHere = (field: "BRANCH_ID" | "SECTION_ID" | "TEAM_ID", id: any) =>
  isAssigned(orgStore.getOrgManagementDetail, field, id);

const onSelectEmployeeSearch = (item: EmployeeModel) => {
  nuxtApp.$router.push("/manage/employee/details/" + item.USER_NAME, {
    replace: true,
  });
};

const onOpenAddNewPositionModal = async () => {
  await orgStore.acGetPositionList({});
  addNewPositionList.value = orgStore.getPositionList;
  addNewPositionModal.value = true;
};

// Gives the employee the selected positions, teams, sections, branches or employees
const onInsertSelected = async (
  field: "pos_id" | "team_id" | "section_id" | "branch_id" | "spacial_user",
  selected: any[]
) => {
  if (selected.length <= 0) {
    nuxtApp.$openAlert("W", nuxtApp.$t("PleaseSelectData"));
    return;
  }
  nuxtApp.$openLoading();
  const result: any = await orgStore.acInsertOrgManagementList(
    selected.map((id) => ({
      id: "",
      user_name: orgUserSeleted.value?.USER_NAME,
      branch_id: "",
      section_id: "",
      team_id: "",
      pos_id: "",
      spacial_user: "",
      create_user: loginStore.loginUser?.USER_NAME,
      action: utilStore.getActnoCode.INSERT,
      [field]: id,
    }))
  );
  nuxtApp.$closeLoading();
  // Reload after an error too: the items before it are saved, and sending them
  // again would only answer "Duplicate data"
  nuxtApp
    .$openAlert(
      result.ERROR_CODE == "00" ? "S" : "E",
      result.ERROR_CODE + ": " + result.ERROR_DESC
    )
    .then(async () => {
      await onLoadOrgManagementDetail(route.params.user);
    });
};

// Takes one position, team, section, branch or employee away from the employee
const onDeleteAssigned = (
  field: "BRANCH_ID" | "SECTION_ID" | "TEAM_ID" | "POS_ID" | "SP_USER",
  value: any
) => {
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      const row = findAssignment(
        orgStore.getOrgManagementDetail,
        field,
        value,
        orgUserSeleted.value?.USER_NAME
      );
      if (!row) {
        nuxtApp.$openAlert("E", "No data found");
        return;
      }
      nuxtApp.$openLoading();
      const result = await orgStore.acInsertOrgManagement({
        id: row.ID,
        action: utilStore.getActnoCode.DELETE,
      });
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") {
        nuxtApp
          .$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC)
          .then(async () => {
            await onLoadOrgManagementDetail(route.params.user);
          });
      } else {
        nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
      }
    })
    .catch(() => {});
};

const viewOrganization = async (type: string) => {
  nuxtApp.$openLoading();
  await orgStore.acGetOrgManagementGroup({
    user_name: orgUserSeleted.value?.USER_NAME,
    type: type,
  });
  orgEmployeeList.value = orgStore.getOrgManagementGroup;
  orgEmployeeModal.value = true;
  nuxtApp.$closeLoading();
};
</script>
