<template>
  <!-- Adds or edits one menu; call openNew() or openEdit(menu) -->
  <v-dialog v-model="open">
    <v-row :justify="'center'">
      <v-col cols="12" md="8" lg="6">
        <v-card elevation="0" rounded="xl">
          <v-card-title class="text-center">
            <h4>{{ $t("addNewMenu") }}</h4>
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text>
            <v-form ref="myForm" class="pa-0">
              <v-row>
                <v-col cols="12" md="6">
                  <v-text-field
                    v-model="txtNameLa"
                    :label="$t('name')"
                    persistent-hint
                    rounded="lg"
                    :rules="[(v) => $textFieldRule(v)]"
                    variant="outlined"
                    density="comfortable"
                    class="py-1"
                  ></v-text-field>
                  <v-text-field
                    v-model="txtNameEn"
                    :label="$t('name') + ' (EN)'"
                    persistent-hint
                    rounded="lg"
                    variant="outlined"
                    density="comfortable"
                    class="py-1"
                  ></v-text-field>
                  <v-text-field
                    v-model="txtPath"
                    :label="'Path'"
                    persistent-hint
                    rounded="lg"
                    variant="outlined"
                    density="comfortable"
                    class="py-1"
                  ></v-text-field>
                  <v-text-field
                    v-model="txtDesc"
                    :label="$t('description')"
                    persistent-hint
                    rounded="lg"
                    variant="outlined"
                    density="comfortable"
                    class="py-1"
                  ></v-text-field>
                  <v-text-field
                    v-model="txtCssIcon"
                    :label="'CSS Icon'"
                    persistent-hint
                    rounded="lg"
                    variant="outlined"
                    density="comfortable"
                    class="py-1"
                  ></v-text-field>
                  <v-file-input
                    v-if="isUpdate"
                    v-model="fileUpload"
                    accept="image/*"
                    label="Image Icon"
                    placeholder="Upload your photos"
                    prepend-icon="mdi-camera"
                    rounded="lg"
                    variant="outlined"
                    density="comfortable"
                  ></v-file-input>
                  <v-radio-group inline :label="$t('type')" v-model="rbType">
                    <v-radio
                      label="Main Menu"
                      value="M"
                      color="primary"
                    ></v-radio>
                    <v-radio
                      label="Sub Menu"
                      value="S"
                      color="warning"
                    ></v-radio>
                  </v-radio-group>

                  <v-combobox
                    v-if="rbType == 'S'"
                    v-model="mainMenuSelected"
                    :items="
                      menuStore.getAllMenuList.filter((el) => el.TYPE == 'M')
                    "
                    density="comfortable"
                    rounded="lg"
                    autocomplete="off"
                    item-title="MENU_NAME_LA"
                    item-value="MENU_ID"
                    :label="'Main menu'"
                    color="primary"
                    variant="outlined"
                    :rules="[(v) => $selectionRule(v)]"
                  ></v-combobox>
                </v-col>
                <v-col cols="12" md="6">
                  <p>Icon color</p>
                  <v-color-picker
                    v-model="txtColor"
                    rounded="xl"
                    class="mt-2 mb-4 w-100"
                  ></v-color-picker>

                  <v-number-input
                    v-model="txtOrder"
                    :label="$t('rowNum')"
                    control-variant="split"
                    variant="outlined"
                    density="comfortable"
                    rounded="lg"
                  ></v-number-input>

                  <v-radio-group
                    inline
                    :label="$t('status')"
                    v-model="rbStatus"
                  >
                    <v-radio
                      v-for="item in menuStore.getMenuStatus"
                      :label="item.TEXT"
                      :value="item.CODE"
                      :class="item.CLASS"
                    ></v-radio>
                  </v-radio-group>
                </v-col>
              </v-row>
            </v-form>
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
const props = defineProps<{ projectId?: string }>();
// After the save is confirmed; the page reloads the menus
const emit = defineEmits(["saved"]);

const nuxtApp: any = useNuxtApp();
const loginStore = useLoginStore();
const menuStore = useMenuStore();
const fileStore = useFileStore();

const open = ref(false);
const action = ref(ACTION_CODE.INSERT);
// Only a saved menu has a folder its icon can go to
const isUpdate = computed(() => action.value == ACTION_CODE.UPDATE);
const myForm = ref();
const menuSelected = ref<AllMenuModel>();
const txtNameLa = ref();
const txtNameEn = ref();
const rbStatus = ref("1");
const txtCssIcon = ref();
const rbType = ref("S");
const txtOrder = ref(10);
const txtPath = ref();
const mainMenuSelected = ref<AllMenuModel | null>();
const txtDesc = ref();
const txtColor = ref("#FFFFFF");
const fileUpload = ref();
const txtIconPath = ref("");

const openNew = () => {
  menuSelected.value = undefined;
  txtNameLa.value = "";
  txtNameEn.value = "";
  rbStatus.value = "1";
  txtCssIcon.value = "";
  rbType.value = "S";
  txtOrder.value = 10;
  txtPath.value = "";
  txtDesc.value = "";
  txtColor.value = "#FFFFFF";
  fileUpload.value = null;
  txtIconPath.value = "";
  mainMenuSelected.value = null;
  action.value = ACTION_CODE.INSERT;
  open.value = true;
};

const openEdit = (item: AllMenuModel) => {
  menuSelected.value = item;
  txtNameLa.value = item.MENU_NAME_LA;
  txtNameEn.value = item.MENU_NAME_EN;
  txtIconPath.value = item.ICON;
  rbStatus.value = item.ENABLE.toString();
  txtCssIcon.value = item.CSS_ICON;
  rbType.value = item.TYPE;
  txtOrder.value = item.MENU_ORDER;
  txtPath.value = item.PATH;
  txtDesc.value = item.MENU_DESC;
  txtColor.value = item.COLOR;
  fileUpload.value = null;
  mainMenuSelected.value =
    item.TYPE == "S"
      ? menuStore.getAllMenuList.find((el) => el.MENU_ID == item.SUB_MENU_ID) ?? null
      : null;
  action.value = ACTION_CODE.UPDATE;
  open.value = true;
};

defineExpose({ openNew, openEdit });

// Answers the name the file is stored under, or null when the upload failed
const uploadFile = async (path: string): Promise<string | null> => {
  const files = new FormData();
  files.append("files", fileUpload.value, fileUpload.value.name);
  files.append("path", path);
  try {
    const res: any = await fileStore.acUploadFiles(files);
    if (res.ERROR_CODE == "00") {
      // The API changes names that Windows refuses
      return res.DATA?.[0] ?? fileUpload.value.name;
    }
    nuxtApp.$openAlert("E", res.ERROR_DESC);
  } catch {
    // $apiFetch already told the user
  }
  return null;
};

const onSave = async () => {
  const { valid } = await myForm.value.validate();
  if (!valid) return;
  nuxtApp.$openLoading();
  let iconPath = txtIconPath.value;
  if (fileUpload.value) {
    const folder =
      "/" + nuxtApp.$env.projectID + "/MENU/" + menuSelected.value?.MENU_ID;
    const fileName = await uploadFile(folder);
    if (!fileName) {
      // The menu keeps its current icon
      nuxtApp.$closeLoading();
      return;
    }
    iconPath = folder + "/" + fileName;
  }
  const oldIcon = menuSelected.value?.ICON;

  const result = await menuStore.acInsertMenu({
    project_id: props.projectId,
    menu_id: menuSelected.value?.MENU_ID,
    user: loginStore.loginUser?.USER_NAME,
    status: rbStatus.value,
    icon: iconPath ? iconPath : "",
    css_icon: txtCssIcon.value,
    type: rbType.value,
    color: txtColor.value,
    name_en: txtNameEn.value,
    name_la: txtNameLa.value,
    order: txtOrder.value,
    path: txtPath.value,
    sub_menu_id: mainMenuSelected.value ? mainMenuSelected.value.MENU_ID : "",
    desc: txtDesc.value,
    action: action.value,
  });
  if (result.ERROR_CODE == "00") {
    // REMOVE OLD FILE only now that the menu uses the new one. The file server
    // ignores case, so the same name in another case is the new file itself.
    if (
      fileUpload.value &&
      oldIcon &&
      oldIcon.toLowerCase() != iconPath.toLowerCase()
    ) {
      await fileStore.acRemoveFile({ path: oldIcon }).catch(() => {});
    }
    nuxtApp.$closeLoading();
    nuxtApp
      .$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC)
      .then(() => {
        open.value = false;
        emit("saved");
      });
  } else {
    nuxtApp.$closeLoading();
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
  }
};
</script>
