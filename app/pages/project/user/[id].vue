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
      <v-data-table
        :search="txtSearch"
        :headers="tableHeaders"
        :items="dataList"
        class="rounded-xl custom-table-header m-shadow"
        density="comfortable"
        v-model:page="page"
        :items-per-page="itemsPerPage"
        :items-per-page-text="$t('itemShowing')"
        :mobile="nuxtApp.$isMobile($vuetify, ['XS', 'SM'])"
      >
        <template v-slot:top="">
          <base-table-toolbar v-model:search="txtSearch" :title="$t('systemUsers')">
            <template #actions>
              <v-btn
                color="primary"
                variant="tonal"
                class="mr-2"
                @click="employeeModal = true"
                ><Icon
                  name="hugeicons:user"
                  class="mr-1 text-primary"
                  size="1.2rem"
                ></Icon
                >{{ $t("searchEmployee") }}</v-btn
              >
              <v-btn
                color="success"
                variant="tonal"
                class="mr-2"
                @click="userRoleDialog.openNew()"
                ><Icon
                  name="line-md:plus"
                  class="mr-1 text-success"
                  size="1.2rem"
                ></Icon
                >{{ $t("addNew") }}</v-btn
              >
            </template>
          </base-table-toolbar>
        </template>
        <template v-slot:no-data>
          <base-no-data></base-no-data>
        </template>

        <template v-slot:item.ROLE_NAME_LA="{ item }: any">
          <v-chip label @click="userRoleDialog.openEdit(item)">
            <span class="text-primary">{{ item.ROLE_NAME_LA }}</span>
          </v-chip>
        </template>

        <template v-slot:item.ACTION="{ item }: any">
          <project-reset-info v-if="loginStore.isAdmin" :item="item" />
          <v-btn
            variant="tonal"
            size="small"
            color="warning"
            class="mx-1"
            @click="userRoleDialog.openEdit(item)"
          >
            <Icon name="fa7-regular:edit" class="text-warning" />
          </v-btn>
          <v-btn
            variant="tonal"
            size="small"
            color="error"
            class="ma-1"
            @click="onDeleteItem(item)"
          >
            <Icon name="mdi-light:delete" class="text-error" />
          </v-btn>

          <v-tooltip text="Reset device code" v-if="loginStore.isAdmin">
            <template v-slot:activator="{ props }">
              <v-btn
                :variant="'tonal'"
                size="small"
                :color="item.DEVICE_CODE ? 'warning' : 'success'"
                class="ma-1"
                @click="onResetDeviceCode(item)"
                v-bind="props"
                :disabled="!item.DEVICE_CODE"
              >
                <Icon
                  name="ix:generic-device-refresh"
                  :class="item.DEVICE_CODE ? 'text-warning' : 'text-success'"
                />
              </v-btn>
            </template>
          </v-tooltip>
        </template>
      </v-data-table>
    </div>
  </v-container>

  <project-user-role-dialog ref="userRoleDialog" @saved="onLoadUserRole" />
  <project-employee-search-dialog
    v-model="employeeModal"
    :user-roles="dataList"
    @edit="(item) => userRoleDialog.openEdit(item)"
    @add="(employee) => userRoleDialog.openNew(employee)"
  />
</template>

<script setup lang="ts">
definePageMeta({
  layout: "custom",
  middleware: ["auth"],
});

const nuxtApp: any = useNuxtApp();
const route: any = useRoute();

const projectStore = useProjectStore();
const loginStore = useLoginStore();
const utilStore = useUtilStore();
const roleStore = useRoleStore();
const orgStore = useOrgStore();
const userStore = useUserStore();

const dataList: any = ref([]);
const txtSearch = ref("");
const page = ref(1);
const itemsPerPage = ref(10);
const tableHeaders: any = [
  { title: nuxtApp.$t("id"), key: "USER_NAME", align: "start" },
  { title: nuxtApp.$t("lastLogin"), key: "LAST_LOGIN", align: "start" },
  { title: nuxtApp.$t("role"), key: "ROLE_NAME_LA", align: "start" },
  { title: nuxtApp.$t("name"), key: "FULL_NAME_LA", align: "start" },
  { title: nuxtApp.$t("position"), key: "POS_NAME", align: "start" },
  { title: nuxtApp.$t("branch"), key: "BR_NAME", align: "start" },
  { title: nuxtApp.$t("section"), key: "SEC_NAME", align: "start" },
  { title: "", sortable: false, align: "center", key: "ACTION" },
];

const itemSelected = ref<ProjectListModel>();
const employeeModal = ref(false);
const userRoleDialog = ref();

onMounted(async () => {
  await onInitLoading();
  await onLoadUserRole();
  await onLoadRoleList();
  await orgStore.acGetOrganizationList({});
  await orgStore.acGetPositionList({});
});

const onInitLoading = async () => {
  if (projectStore.getProjectList.length <= 0) {
    nuxtApp.$openLoading();
    await projectStore.acGetProjectList({ status: "", type: "" });
    nuxtApp.$closeLoading();
  }
  const item = projectStore.getProjectList.find(
    (el) => el.PRO_ID == route.params.id
  );
  if (item) {
    itemSelected.value = item;
  } else {
    nuxtApp.$openAlert("E", "No project info").then(() => {
      nuxtApp.$router.back();
    });
  }
};

const onLoadUserRole = async () => {
  nuxtApp.$openLoading();
  await roleStore.acGetRoleDetailList({
    project_id: itemSelected.value?.PRO_ID,
    role_id: "",
  });
  dataList.value = roleStore.getUserRoleList;
  nuxtApp.$closeLoading();
};

const onLoadRoleList = async () => {
  nuxtApp.$openLoading();
  await roleStore.acGetRoleList({
    project_id: itemSelected.value?.PRO_ID,
  });
  nuxtApp.$closeLoading();
};

// Answers a save or delete, then reloads the users
const showResult = (result: ResponseModel) => {
  if (result.ERROR_CODE == "00") {
    nuxtApp
      .$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC)
      .then(async () => {
        await onLoadUserRole();
      });
  } else {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
  }
};

const onDeleteItem = async (item: UserRoleModel) => {
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      nuxtApp.$openLoading();
      const result = await roleStore.acInsertUserRole({
        id: item.ID,
        action: utilStore.getActnoCode.DELETE,
      });
      nuxtApp.$closeLoading();
      showResult(result);
    })
    .catch(() => {});
};

const onResetDeviceCode = async (item: UserRoleModel) => {
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("confirmReset"))
    .then(async () => {
      nuxtApp.$openLoading();
      const result = await userStore.acResetDeviceCode({
        project_id: item.PRO_ID,
        user_name: item.USER_NAME,
        user: loginStore.loginUser?.USER_NAME,
      });
      nuxtApp.$closeLoading();
      showResult(result);
    })
    .catch(() => {});
};
</script>
