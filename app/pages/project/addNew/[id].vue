<template>
  <div class="form-page">
    <nuxt-link :to="backTo" class="form-page__back">
      <Icon name="material-symbols:arrow-back-rounded" size="1.1rem" />
      {{ isNew ? $t("backToList") : itemName || $t("backToList") }}
    </nuxt-link>

    <v-form ref="myForm" class="form-card" @submit.prevent="onSave">
      <header class="form-card__head">
        <span class="form-card__icon">
          <Icon :name="previewIcon" size="1.6rem" />
        </span>
        <div class="form-card__titles">
          <h1 class="form-card__title">{{ isNew ? $t("addSystem") : $t("editSystem") }}</h1>
          <p class="form-card__sub">
            <template v-if="isNew">{{ txtNameLa }}</template>
            <template v-else>
              {{ itemName }}
              <span class="form-card__code">{{ itemSelected?.PRO_ID }}</span>
            </template>
          </p>
        </div>
      </header>

      <fieldset class="form-group">
        <legend class="d-sr-only">{{ $t("systemInfo") }}</legend>
        <h2 class="form-group__title" aria-hidden="true">{{ $t("systemInfo") }}</h2>
        <div class="form-grid">
          <v-text-field
            v-model.trim="txtNameLa"
            :label="$t('nameLa') + ' *'"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            color="primary"
            maxlength="200"
            :rules="[(v) => $textFieldRule(v)]"
          />
          <v-text-field
            v-model.trim="txtNameEn"
            :label="$t('nameEn') + ' *'"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            color="primary"
            maxlength="200"
            :rules="[(v) => $textFieldRule(v)]"
          />
          <v-text-field
            v-model.trim="txtIcon"
            class="form-grid__full"
            :label="$t('iconName')"
            :hint="$t('iconHint')"
            persistent-hint
            placeholder="gg:website"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            color="primary"
            maxlength="100"
          >
            <template #prepend-inner>
              <Icon :name="previewIcon" size="1.25rem" class="form-grid__icon" />
            </template>
          </v-text-field>
        </div>
      </fieldset>

      <fieldset class="form-group">
        <legend class="d-sr-only">{{ $t("classification") }}</legend>
        <h2 class="form-group__title" aria-hidden="true">{{ $t("classification") }}</h2>
        <v-select
          v-model="groupId"
          :items="projectStore.getProjecGroup"
          item-title="GROUP_NAME"
          item-value="GROUP_ID"
          :label="$t('systemGroup') + ' *'"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          color="primary"
          :rules="[(v) => $selectionRule(v)]"
          class="mb-2"
        />

        <p class="form-group__label">{{ $t("type") }}</p>
        <v-chip-group v-model="rbType" mandatory selected-class="form-chip--on" column class="form-chips" :aria-label="$t('type')">
          <v-chip
            v-for="item in projectStore.getProjectType"
            :key="item.CODE"
            :value="item.CODE"
            variant="outlined"
            rounded="lg"
            size="large"
            class="form-chip"
          >
            <Icon :name="item.ICON ?? ''" class="mr-2" />
            {{ item.TEXT }}
          </v-chip>
        </v-chip-group>

        <p class="form-group__label">{{ $t("status") }}</p>
        <v-chip-group v-model="rbStatus" mandatory selected-class="form-chip--on" column class="form-chips" :aria-label="$t('status')">
          <v-chip
            v-for="item in projectStore.getProjectStatus"
            :key="item.CODE"
            :value="item.CODE"
            variant="outlined"
            rounded="lg"
            size="large"
            class="form-chip"
          >
            <span class="form-toggle__dot" :class="item.CLASS?.replace('text-', 'bg-')" />
            {{ item.TEXT }}
          </v-chip>
        </v-chip-group>

        <p class="form-group__note">
          <Icon name="material-symbols:info-outline-rounded" size="1.05rem" />
          {{ $t("deployMovedHint") }}
        </p>
      </fieldset>

      <footer class="form-card__foot">
        <v-btn variant="text" rounded="lg" height="40" class="text-none" :to="backTo">
          {{ $t("Cancel") }}
        </v-btn>
        <v-btn type="submit" color="primary" variant="flat" rounded="lg" height="40" class="text-none" :loading="saving">
          {{ $t("Save") }}
        </v-btn>
      </footer>
    </v-form>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

definePageMeta({
  layout: "custom",
  middleware: ["auth", "menu"],
  menuPath: "/project",
});

const nuxtApp: any = useNuxtApp();
const route: any = useRoute();
const { locale } = useI18n();

const projectStore = useProjectStore();
const utilStore = useUtilStore();
const loginStore = useLoginStore();

const isNew = computed(() => route.params.id == "NEW");
const myForm = ref();
const saving = ref(false);
const txtNameLa = ref("");
const txtNameEn = ref("");
const txtIcon = ref("");
const groupId = ref<number | null>(null);
const rbStatus = ref("A");
const rbType = ref("W");
const itemSelected = ref<ProjectListModel>();

// The saved name in the chosen language
const itemName = computed(() =>
  locale.value == "en"
    ? itemSelected.value?.PRO_NAME_EN || itemSelected.value?.PRO_NAME_LA
    : itemSelected.value?.PRO_NAME_LA
);
const previewIcon = computed(() => (/^[\w-]+:[\w-]+$/.test(txtIcon.value) ? txtIcon.value : "gg:website"));
const backTo = computed(() =>
  isNew.value || !itemSelected.value ? "/project" : "/project/details/" + itemSelected.value.PRO_ID
);

onMounted(async () => {
  nuxtApp.$openLoading();
  await projectStore.acGetProjectGroup({ status: "A" });
  if (!isNew.value) {
    // Always the full list: the home page keeps only the systems the user may see
    await projectStore.acGetProjectList({ status: "", type: "" });
  }
  nuxtApp.$closeLoading();
  if (isNew.value) return;

  const item = projectStore.getProjectList.find((el) => el.PRO_ID == route.params.id);
  if (!item) {
    nuxtApp.$openAlert("E", nuxtApp.$t("noProjectInfo")).then(() => nuxtApp.$router.push("/project"));
    return;
  }
  itemSelected.value = item;
  txtNameLa.value = item.PRO_NAME_LA ?? "";
  txtNameEn.value = item.PRO_NAME_EN ?? "";
  txtIcon.value = item.PRO_ICON ?? "";
  rbType.value = item.PRO_TYPE || "W";
  rbStatus.value = item.PRO_STATUS || "A";
  groupId.value = item.GROUP_ID ?? null;
});

const onSave = async () => {
  const { valid } = await myForm.value.validate();
  if (!valid) return;
  saving.value = true;
  const result: ResponseModel = await projectStore.acInsertProjectInfo({
    project_id: itemSelected.value?.PRO_ID,
    name_la: txtNameLa.value,
    name_en: txtNameEn.value,
    status: rbStatus.value,
    type: rbType.value,
    icon: txtIcon.value,
    group_id: groupId.value,
    // The server sets this from the session; sent for setups with the permission check off
    user: loginStore.loginUser?.USER_NAME,
    action: isNew.value ? utilStore.getActnoCode.INSERT : utilStore.getActnoCode.UPDATE,
  });
  saving.value = false;
  if (result.ERROR_CODE != "00") {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    return;
  }
  // The API answers the id of the saved system (the new one on INSERT)
  const id = (result.DATA as any)?.PRO_ID ?? itemSelected.value?.PRO_ID;
  nuxtApp.$router.push(id ? "/project/details/" + id : "/project");
};
</script>

<style scoped>
.form-page {
  max-width: 760px;
  margin: 0 auto;
}
.form-page__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  color: var(--color-text-subtle);
  text-decoration: none;
}
.form-page__back:hover {
  color: var(--color-primary);
}
.form-card {
  background: var(--color-surface);
  border: 1px solid var(--color-line);
  border-radius: 10px;
  overflow: hidden;
}
.form-card__head {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--color-line);
}
.form-card__icon {
  display: grid;
  place-items: center;
  flex: 0 0 48px;
  height: 48px;
  border-radius: 10px;
  background: rgb(var(--v-theme-primary), 0.1);
  color: var(--color-primary);
}
.form-card__title {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.form-card__sub {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-subtle);
}
.form-card__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
}
.form-group {
  border: 0;
  margin: 0;
  padding: 22px 24px 8px;
}
.form-group + .form-group {
  border-top: 1px solid var(--color-line);
}
.form-group__title {
  margin-bottom: 16px;
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text-strong);
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 16px;
}
.form-grid__full {
  grid-column: 1 / -1;
}
.form-grid__icon {
  color: var(--color-primary);
}
.form-group__label {
  margin: 4px 0 6px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.form-chips {
  margin-bottom: 12px;
}
.form-chip {
  border-color: var(--color-line-strong) !important;
  color: var(--color-text-strong) !important;
}
.form-chip--on {
  border-color: var(--color-primary) !important;
  background: rgb(var(--v-theme-primary), 0.08);
  color: var(--color-primary-dark) !important;
  font-weight: 600;
}
.form-toggle__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 8px;
}
.form-group__note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 4px 0 16px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--color-surface-page);
  font-size: 13px;
  color: var(--color-text-subtle);
}
.form-card__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 24px;
  border-top: 1px solid var(--color-line);
  background: var(--color-surface-page);
}
@media (max-width: 599px) {
  .form-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .form-card__head,
  .form-group,
  .form-card__foot {
    padding-left: 16px;
    padding-right: 16px;
  }
}
</style>
