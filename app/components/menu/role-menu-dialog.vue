<template>
  <!-- Picks menus to give a role; call show(roleId) -->
  <v-dialog v-model="open">
    <v-row :justify="'center'">
      <v-col cols="12" md="10" lg="8">
        <v-card elevation="0" rounded="xl">
          <v-card-title class="text-center">
            <h4>{{ $t("addNewMenu") }}</h4>
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text class="overflow-auto" style="height: 80vh">
            <div v-if="allMenuRoleList.length > 0">
              <div v-for="m in allMenuRoleList.filter((el: any) => el.TYPE == 'M')">
                <div>
                  <v-row class="ma-0">
                    <v-col>
                      <span> {{ m.MENU_NAME_LA }}</span> </v-col
                    ><v-spacer></v-spacer>
                    <v-checkbox
                      v-if="!isGiven(m.MENU_ID)"
                      v-model="m.IS_SELECTED"
                      color="primary"
                      :label="$t('selectAll')"
                      :value="true"
                      hide-details
                      @update:model-value="onSelectAll(m)"
                    ></v-checkbox>
                    <menu-added-mark v-else />
                  </v-row>
                </div>
                <v-divider></v-divider>
                <div
                  v-for="item in allMenuRoleList.filter((el: any) => el.SUB_MENU_ID == m.MENU_ID)"
                  :key="item.MENU_ID"
                  class="bg-white mb-2 rounded-lg"
                >
                  <div>
                    <menu-row :item="item">
                      <template #actions>
                        <v-checkbox
                          v-if="!isGiven(item.MENU_ID)"
                          v-model="item.IS_SELECTED"
                          color="primary"
                          :label="$t('select')"
                          :value="true"
                          hide-details
                          @update:model-value="onSelect(item)"
                        ></v-checkbox>
                        <menu-added-mark v-else />
                      </template>
                    </menu-row>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-center">
              <base-no-data></base-no-data>
            </div>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="success" variant="tonal" rounded="lg" @click="onSave">
              <Icon name="material-symbols:save-rounded" class="text-success" />
              <span>{{ $t("Save") }} ({{ picked().length }})</span>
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
// After the save is confirmed; the page reloads the role menus
const emit = defineEmits(["saved"]);

const nuxtApp: any = useNuxtApp();
const menuStore = useMenuStore();

const open = ref(false);
const roleIdSelected = ref("");
// The menus the role already has
const given = ref<MenuModel[]>([]);
const allMenuRoleList = ref<any[]>([]);

const isGiven = (menuId: any) => given.value.some((el) => el.MENU_ID == menuId);
const picked = () => allMenuRoleList.value.filter((el) => el.IS_SELECTED == true);

const show = (roleId: any) => {
  allMenuRoleList.value = menuStore.getAllMenuList.map((el) => ({
    ...el,
    IS_SELECTED: false,
  }));
  given.value = menuStore.roleMenuList.filter((el) => el.ROLE_ID == roleId);
  roleIdSelected.value = roleId.toString();
  open.value = true;
};

defineExpose({ show });

const byId = (menuId: any) =>
  allMenuRoleList.value.find((e) => e.MENU_ID == menuId);

// Ticking a main menu ticks or clears all its sub menus
const onSelectAll = (item: any) => {
  menuStore.getAllMenuList
    .filter((el) => el.SUB_MENU_ID == item.MENU_ID || el.MENU_ID == item.MENU_ID)
    .forEach((element) => {
      byId(element.MENU_ID).IS_SELECTED = item.IS_SELECTED ? true : false;
    });
};

// A main menu is ticked while any of its sub menus is, unless the role already has it
const onSelect = (item: any) => {
  const anyTicked = allMenuRoleList.value.some(
    (el) => el.SUB_MENU_ID == item.SUB_MENU_ID && el.IS_SELECTED
  );
  byId(item.SUB_MENU_ID).IS_SELECTED = anyTicked && !isGiven(item.SUB_MENU_ID);
};

const onSave = async () => {
  if (roleIdSelected.value == "" || picked().length <= 0) {
    nuxtApp.$openAlert("W", "Please select a menu");
    return;
  }
  const result = await menuStore.acInsertMenuRole({
    role_id: roleIdSelected.value,
    menu_id: picked().map((item) => item.MENU_ID).toString(),
    action: ACTION_CODE.INSERT,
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
