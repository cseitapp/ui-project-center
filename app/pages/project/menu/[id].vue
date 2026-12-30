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
      <v-btn
        v-if="tab == 1"
        color="success"
        variant="tonal"
        class="mr-2"
        @click="menuForm.openNew()"
        ><Icon
          name="line-md:plus"
          class="mr-1 text-success"
          size="1.2rem"
        ></Icon
        >{{ $t("addNew") }}</v-btn
      >
    </v-row>
    <div class="py-2">
      <v-tabs
        v-model="tab"
        align-tabs="center"
        color="primary"
        class="bg-white rounded-xl"
        stacked
      >
        <v-tab :value="1">
          <Icon
            name="hugeicons:menu-square"
            class="mb-1"
            :class="tab == 1 ? 'text-primary' : ''"
          ></Icon>

          {{ $t("allMenus") }}
        </v-tab>

        <v-tab :value="2">
          <Icon
            name="bi:menu-up"
            class="mb-1"
            :class="tab == 2 ? 'text-primary' : ''"
          ></Icon>

          {{ $t("accessRights") }}
        </v-tab>
      </v-tabs>

      <v-tabs-window v-model="tab">
        <v-tabs-window-item :value="1">
          <div v-if="menuStore.getAllMenuList.length > 0">
            <div v-for="m in mainMenus">
              <v-divider></v-divider>
              <div>
                <v-row class="ma-0">
                  <v-col>
                    <h3>{{ m.MENU_NAME_LA }}</h3> </v-col
                  ><v-spacer></v-spacer>
                  <menu-edit-button @click="menuForm.openEdit(m)" />
                  <base-delete-button
                    v-if="subMenusOf(m).length <= 0"
                    @click="onDeleteMenuItem(m)"
                  />
                </v-row>
              </div>
              <div
                v-for="item in subMenusOf(m)"
                :key="item.MENU_ID"
                class="bg-white mb-2 rounded-lg"
              >
                <div>
                  <menu-row :item="item">
                    <template #actions>
                      <menu-edit-button @click="menuForm.openEdit(item)" />
                      <base-delete-button @click="onDeleteMenuItem(item)" />
                    </template>
                  </menu-row>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="text-center">
            <base-no-data></base-no-data></div
        ></v-tabs-window-item>
        <v-tabs-window-item :value="2">
          <div v-if="dataList.length <= 0" class="text-center">
            <base-no-data></base-no-data>
          </div>
          <div v-else>
            <v-expansion-panels
              v-model="panel"
              elevation="0"
              multiple
              rounded="xl"
              variant="popout"
              hideActions
            >
              <v-expansion-panel
                v-for="(i, idx) in dataList"
                :key="i.ROLE_ID"
                class="my-1"
                :value="idx"
              >
                <v-expansion-panel-title expand-icon="mdi-menu-down">
                  <v-row :align="'center'">
                    <div>
                      <v-chip label color="primary">
                        {{ i.ROLE_ID }}
                      </v-chip>
                    </div>
                    <v-col>
                      <p class="my-2">
                        <span class="text-secondary">{{ $t("name") }}</span
                        >: {{ i.ROLE_NAME_LA }}
                      </p>
                      <p class="my-2">
                        <span class="text-secondary">{{ $t("name") }} (EN)</span
                        >:
                        {{ i.ROLE_NAME_EN }}
                      </p>
                    </v-col>

                    <v-col>
                      <v-row class="ma-0 h-100" justify="end">
                        <v-btn
                          color="secondary"
                          variant="tonal"
                          density="comfortable"
                          class="ma-1"
                          @click="roleMenuDialog.show(i.ROLE_ID)"
                        >
                          <Icon name="line-md:plus" class="text-success mr-1" />
                          <span>{{ $t("addMenu") }}</span>
                        </v-btn>
                      </v-row>
                    </v-col>
                  </v-row>
                </v-expansion-panel-title>
                <v-expansion-panel-text>
                  <menu-role-menus
                    :role-id="i.ROLE_ID"
                    @delete="onDeleteMenuRoleItem"
                  />
                </v-expansion-panel-text>
              </v-expansion-panel>
            </v-expansion-panels>
          </div>
        </v-tabs-window-item>
      </v-tabs-window>
    </div>
  </v-container>

  <menu-form-dialog
    ref="menuForm"
    :project-id="itemSelected?.PRO_ID"
    @saved="onLoadAllMenu"
  />
  <menu-role-menu-dialog ref="roleMenuDialog" @saved="onLoadMenuRole" />
</template>

<script setup lang="ts">
definePageMeta({
  layout: "custom",
  middleware: ["auth", "menu"],
  menuPath: "/project",
});

const nuxtApp: any = useNuxtApp();
const route: any = useRoute();

const projectStore = useProjectStore();
const utilStore = useUtilStore();
const roleStore = useRoleStore();
const menuStore = useMenuStore();
const fileStore = useFileStore();

const dataList: any = ref([]);
const itemSelected = ref<ProjectListModel>();
const tab = ref(1);
const panel = ref<number[]>([]);
const menuForm = ref();
const roleMenuDialog = ref();

const mainMenus = computed(() =>
  menuStore.getAllMenuList.filter((el) => el.TYPE == "M")
);
const subMenusOf = (m: AllMenuModel) =>
  menuStore.getAllMenuList.filter((el) => el.SUB_MENU_ID == m.MENU_ID);

onMounted(async () => {
  await onInitLoading();
  await onLoadAllMenu();
  await onLoadRoleList();
  await onLoadMenuRole();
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

const onLoadRoleList = async () => {
  nuxtApp.$openLoading();
  await roleStore.acGetRoleList({
    project_id: itemSelected.value?.PRO_ID,
  });
  dataList.value = roleStore.getRoleList;
  nuxtApp.$closeLoading();
};

const onLoadMenuRole = async () => {
  nuxtApp.$openLoading();
  menuStore.acGetRoleMenuList({
    project_id: itemSelected.value?.PRO_ID,
    role_id: "",
  });
  nuxtApp.$closeLoading();
};

const onLoadAllMenu = async () => {
  nuxtApp.$openLoading();
  menuStore.acGetAllMenuList({
    project_id: itemSelected.value?.PRO_ID,
  });
  nuxtApp.$closeLoading();
};

const onDeleteMenuItem = async (item: AllMenuModel) => {
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      nuxtApp.$openLoading();
      const result = await menuStore.acInsertMenu({
        menu_id: item.MENU_ID,
        action: utilStore.getActnoCode.DELETE,
      });
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") {
        if (item.ICON) {
          // REMOVE OLD FILE
          await fileStore.acRemoveFile({ path: item.ICON }).catch(() => {});
        }
        nuxtApp
          .$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC)
          .then(async () => {
            await onLoadAllMenu();
          });
      } else {
        nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
      }
    })
    .catch(() => {});
};

// Taking a main menu away also takes its sub menus
const onDeleteMenuRoleItem = async (item: MenuModel) => {
  const menuList = menuStore.roleMenuList
    .filter(
      (el) =>
        el.ROLE_ID == item.ROLE_ID &&
        (el.MENU_ID == item.MENU_ID || el.SUB_MENU_ID == item.MENU_ID)
    )
    .map(({ MENU_ID }) => MENU_ID);

  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      nuxtApp.$openLoading();
      const result = await menuStore.acInsertMenuRole({
        role_id: item.ROLE_ID,
        menu_id: menuList.toString(),
        action: utilStore.getActnoCode.DELETE,
      });
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") {
        nuxtApp
          .$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC)
          .then(async () => {
            await onLoadMenuRole();
          });
      } else {
        nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
      }
    })
    .catch(() => {});
};
</script>
