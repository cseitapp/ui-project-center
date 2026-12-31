<template>
  <!-- Adds or edits one menu; call openNew(mainMenuId?) or openEdit(menu) -->
  <v-dialog v-model="open" max-width="640" scrollable>
    <v-card rounded="lg">
      <v-card-title class="menu-form__head">
        <span>{{ isUpdate ? $t("editMenu") : $t("addMenu") }}</span>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </v-card-title>
      <v-divider />

      <v-card-text class="menu-form__body">
        <v-form id="menu-form" ref="myForm" @submit.prevent="onSave">
          <div class="menu-form__type">
            <span class="menu-form__label">{{ $t("type") }}</span>
            <v-chip-group v-model="rbType" mandatory selected-class="menu-chip--on" :aria-label="$t('type')">
              <v-chip value="M" variant="outlined" rounded="lg" size="large" class="menu-chip">
                <Icon name="material-symbols:folder-outline-rounded" class="mr-2" />{{ $t("mainMenu") }}
              </v-chip>
              <v-chip value="S" variant="outlined" rounded="lg" size="large" class="menu-chip" :disabled="subCount > 0">
                <Icon name="material-symbols:description-outline-rounded" class="mr-2" />{{ $t("subMenu") }}
              </v-chip>
            </v-chip-group>
            <p v-if="subCount > 0" class="menu-form__type-note">{{ $t("mainMenuHasSubs", { n: subCount }, subCount) }}</p>
          </div>

          <div class="menu-form__grid">
            <v-select
              v-if="rbType == 'S'"
              v-model="mainMenuId"
              class="menu-form__wide"
              :items="mainMenuItems"
              :label="$t('mainMenu')"
              :rules="[(v) => $selectionRule(v)]"
              v-bind="FIELD"
            />
            <v-text-field
              v-model.trim="txtNameLa"
              :label="$t('nameLa')"
              :rules="[(v) => $textFieldRule(v)]"
              v-bind="FIELD"
            />
            <v-text-field v-model.trim="txtNameEn" :label="$t('nameEn')" v-bind="FIELD" />
            <v-text-field
              v-model.trim="txtPath"
              class="menu-form__wide menu-form__mono"
              :label="$t('menuPath')"
              placeholder="/manage/user"
              v-bind="FIELD"
            />
            <v-text-field v-model="txtDesc" class="menu-form__wide" :label="$t('description')" v-bind="FIELD" />

            <v-text-field
              v-model.trim="txtCssIcon"
              class="menu-form__wide menu-form__mono"
              :label="$t('cssIcon')"
              :hint="$t('cssIconHint')"
              persistent-hint
              v-bind="FIELD"
            >
              <template #prepend-inner>
                <menu-icon :item="{ CSS_ICON: txtCssIcon, TYPE: rbType }" small />
              </template>
            </v-text-field>

            <div class="menu-form__wide">
              <v-file-input
                v-if="isUpdate"
                v-model="fileUpload"
                accept="image/*"
                :label="$t('imageIcon')"
                prepend-icon=""
                :hint="txtIconPath || ''"
                persistent-hint
                v-bind="FIELD"
              >
                <template #prepend-inner>
                  <Icon name="material-symbols:image-outline-rounded" size="1.2rem" class="menu-form__muted" />
                </template>
              </v-file-input>
              <p v-else class="menu-form__note">{{ $t("imageIconHint") }}</p>
            </div>

            <div class="menu-form__wide menu-form__colors">
              <span id="menu-color-label" class="menu-form__label">{{ $t("iconColor") }}</span>
              <div class="menu-form__swatches">
                <!-- One tab stop; arrow keys move between colours -->
                <div role="radiogroup" aria-labelledby="menu-color-label" class="menu-form__swatch-group" @keydown="onSwatchKey">
                  <button
                    v-for="(c, i) in SWATCHES"
                    :key="c.hex"
                    ref="swatchRefs"
                    type="button"
                    role="radio"
                    class="menu-form__swatch"
                    :class="{ 'menu-form__swatch--on': sameColor(c.hex, txtColor) }"
                    :style="{ background: c.hex }"
                    :aria-checked="sameColor(c.hex, txtColor)"
                    :tabindex="i == focusIndex ? 0 : -1"
                    :aria-label="$t(c.name)"
                    :title="$t(c.name)"
                    @click="txtColor = c.hex"
                  />
                </div>
                <label class="menu-form__custom">
                  <input v-model="txtColor" type="color" :aria-label="$t('customColor')" />
                  <span class="menu-form__hex">{{ (txtColor || "").toUpperCase() }}</span>
                </label>
              </div>
            </div>

            <v-number-input
              v-model="txtOrder"
              :label="$t('order')"
              :min="1"
              control-variant="split"
              :rules="[(v) => (v != null && v !== '' && Number(v) >= 1) || $t('orderRequired')]"
              v-bind="FIELD"
            />
            <div class="menu-form__switch">
              <v-switch
                v-model="enabled"
                color="primary"
                inset
                density="compact"
                hide-details
                :label="$t('menuEnabled')"
              />
            </div>
          </div>
        </v-form>
      </v-card-text>

      <v-divider />
      <v-card-actions class="px-4 py-3">
        <v-spacer />
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" type="submit" form="menu-form">
          {{ $t("Save") }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ projectId?: string }>();
// After the save is confirmed; the page reloads the menus
const emit = defineEmits(["saved"]);

const nuxtApp: any = useNuxtApp();
const { locale } = useI18n();
const loginStore = useLoginStore();
const menuStore = useMenuStore();
const fileStore = useFileStore();

const FIELD = { variant: "outlined", density: "comfortable", rounded: "lg", color: "primary" } as const;
const SWATCHES = [
  { hex: "#FFFFFF", name: "colorWhite" },
  { hex: "#2B6BA0", name: "colorBlue" },
  { hex: "#08437D", name: "colorNavy" },
  { hex: "#0F766E", name: "colorTeal" },
  { hex: "#15803D", name: "colorGreen" },
  { hex: "#B45309", name: "colorAmber" },
  { hex: "#B91C1C", name: "colorRed" },
  { hex: "#6D28D9", name: "colorPurple" },
  { hex: "#374151", name: "colorGrey" },
];
const sameColor = (a?: string, b?: string) => (a ?? "").toLowerCase() == (b ?? "").toLowerCase();

const open = ref(false);
const action = ref(ACTION_CODE.INSERT);
// Only a saved menu has a folder its icon can go to
const isUpdate = computed(() => action.value == ACTION_CODE.UPDATE);
const myForm = ref();
const menuSelected = ref<AllMenuModel>();
const txtNameLa = ref("");
const txtNameEn = ref("");
const enabled = ref(true);
const txtCssIcon = ref("");
const rbType = ref("S");
const txtOrder = ref<number | null>(10);
const txtPath = ref("");
const mainMenuId = ref<string | null>(null);
const txtDesc = ref("");
const txtColor = ref("#FFFFFF");
const fileUpload = ref();
const txtIconPath = ref("");
const swatchRefs = ref<HTMLButtonElement[]>([]);

// A main menu with sub menus can't become a sub menu; its sub menus would be lost
const subCount = computed(() =>
  menuSelected.value?.TYPE == "M"
    ? menuStore.getAllMenuList.filter((el) => el.SUB_MENU_ID == menuSelected.value?.MENU_ID).length
    : 0
);

// The checked swatch takes the tab stop; with a custom colour, the first one does
const focusIndex = computed(() => Math.max(0, SWATCHES.findIndex((c) => sameColor(c.hex, txtColor.value))));
const onSwatchKey = (e: KeyboardEvent) => {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const next = (focusIndex.value + step + SWATCHES.length) % SWATCHES.length;
  txtColor.value = SWATCHES[next]!.hex;
  nextTick(() => swatchRefs.value[next]?.focus());
};

const mainMenuItems = computed(() =>
  menuStore.getAllMenuList
    .filter((el) => el.TYPE == "M" && el.MENU_ID != menuSelected.value?.MENU_ID)
    .map((el) => ({
      value: el.MENU_ID,
      title: locale.value == "en" ? el.MENU_NAME_EN || el.MENU_NAME_LA : el.MENU_NAME_LA,
    }))
);

// mainMenuId: opened from a group's "+ sub menu" button
const openNew = (mainId?: string) => {
  menuSelected.value = undefined;
  txtNameLa.value = "";
  txtNameEn.value = "";
  enabled.value = true;
  txtCssIcon.value = "";
  rbType.value = "S";
  txtPath.value = "";
  txtDesc.value = "";
  txtColor.value = "#FFFFFF";
  fileUpload.value = null;
  txtIconPath.value = "";
  mainMenuId.value = mainId ?? null;
  // Next order inside the group
  const siblings = menuStore.getAllMenuList.filter((el) => (mainId ? el.SUB_MENU_ID == mainId : el.TYPE == "M"));
  txtOrder.value = siblings.length ? Math.max(1, ...siblings.map((el) => Number(el.MENU_ORDER) || 0)) + 1 : 1;
  if (!mainId && menuStore.getAllMenuList.every((el) => el.TYPE != "M")) rbType.value = "M";
  action.value = ACTION_CODE.INSERT;
  open.value = true;
  nextTick(() => myForm.value?.resetValidation());
};

const openEdit = (item: AllMenuModel) => {
  menuSelected.value = item;
  txtNameLa.value = item.MENU_NAME_LA ?? "";
  txtNameEn.value = item.MENU_NAME_EN ?? "";
  txtIconPath.value = item.ICON ?? "";
  enabled.value = String(item.ENABLE) == "1";
  txtCssIcon.value = item.CSS_ICON ?? "";
  rbType.value = item.TYPE;
  txtOrder.value = item.MENU_ORDER;
  txtPath.value = item.PATH ?? "";
  txtDesc.value = item.MENU_DESC ?? "";
  txtColor.value = item.COLOR || "#FFFFFF";
  fileUpload.value = null;
  mainMenuId.value = item.TYPE == "S" ? item.SUB_MENU_ID ?? null : null;
  action.value = ACTION_CODE.UPDATE;
  open.value = true;
  nextTick(() => myForm.value?.resetValidation());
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
    const folder = "/" + nuxtApp.$env.projectID + "/MENU/" + menuSelected.value?.MENU_ID;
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
    status: enabled.value ? "1" : "0",
    icon: iconPath ? iconPath : "",
    css_icon: txtCssIcon.value,
    type: rbType.value,
    color: txtColor.value,
    name_en: txtNameEn.value,
    name_la: txtNameLa.value,
    order: txtOrder.value,
    path: txtPath.value,
    sub_menu_id: rbType.value == "S" && mainMenuId.value ? mainMenuId.value : "",
    desc: txtDesc.value,
    action: action.value,
  });
  if (result.ERROR_CODE == "00") {
    // REMOVE OLD FILE only now that the menu uses the new one. The file server
    // ignores case, so the same name in another case is the new file itself.
    if (fileUpload.value && oldIcon && oldIcon.toLowerCase() != iconPath.toLowerCase()) {
      await fileStore.acRemoveFile({ path: oldIcon }).catch(() => {});
    }
    nuxtApp.$closeLoading();
    nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(() => {
      open.value = false;
      emit("saved");
    });
  } else {
    nuxtApp.$closeLoading();
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
  }
};
</script>

<style scoped>
.menu-form__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 16px;
  font-weight: 700;
}
.menu-form__body {
  padding-top: 20px !important;
}
.menu-form__label {
  display: block;
  margin-bottom: 6px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.menu-form__type {
  margin-bottom: 16px;
}
.menu-chip {
  border-color: var(--color-line-strong) !important;
  color: var(--color-text-strong) !important;
}
.menu-chip--on {
  border-color: var(--color-primary) !important;
  background: rgb(var(--v-theme-primary), 0.08);
  color: var(--color-primary-dark) !important;
  font-weight: 600;
}
.menu-form__type-note {
  margin-top: 4px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.menu-form__swatch-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.menu-form__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 12px;
}
.menu-form__wide {
  grid-column: 1 / -1;
}
.menu-form__mono :deep(input) {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
}
.menu-form__muted {
  color: var(--color-text-subtle);
}
.menu-form__note {
  margin: 0 0 16px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--color-surface-page);
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.menu-form__colors {
  margin-bottom: 20px;
}
.menu-form__swatches {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.menu-form__swatch {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid var(--color-line-strong);
  cursor: pointer;
}
.menu-form__swatch--on {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
.menu-form__swatch:focus-visible,
.menu-form__custom:focus-within {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
.menu-form__custom {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 8px 0 2px;
  border: 1px solid var(--color-line-strong);
  border-radius: 8px;
  cursor: pointer;
}
.menu-form__custom input {
  width: 24px;
  height: 22px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}
.menu-form__hex {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-strong);
}
.menu-form__switch {
  display: flex;
  align-items: center;
  padding-bottom: 22px;
}

@media (max-width: 599px) {
  .menu-form__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
