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
          <project-icon-picker v-model="txtIcon" class="form-grid__full" :used="usedIcons" />
        </div>
        <div v-if="dupLa || dupEn" class="form-warn" role="status">
          <Icon name="material-symbols:warning-outline-rounded" size="1.15rem" class="form-warn__icon" />
          <div>
            <p v-for="d in dupList" :key="d.lang">
              {{ $t(d.lang == "la" ? "sameNameLa" : "sameNameEn") }}
              <nuxt-link :to="'/project/details/' + d.p.PRO_ID" class="form-warn__link" target="_blank">
                {{ (d.lang == "la" ? d.p.PRO_NAME_LA : d.p.PRO_NAME_EN) }} · {{ d.p.PRO_ID }}
              </nuxt-link>
            </p>
          </div>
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

      <section class="form-group" :aria-label="$t('previewInList')">
        <h2 class="form-group__title">{{ $t("previewInList") }}</h2>
        <div class="pv-row">
          <span class="pv-row__icon"><Icon :name="previewIcon" size="1.25rem" /></span>
          <div class="pv-row__name">
            <span class="pv-row__la">{{ txtNameLa || $t("nameLa") }}</span>
            <span class="pv-row__en">{{ txtNameEn || $t("nameEn") }}</span>
          </div>
          <span class="pv-row__code">{{ itemSelected?.PRO_ID || $t("newSystemCode") }}</span>
          <span v-if="typeItem" class="pv-row__meta">
            <Icon :name="typeItem.ICON ?? ''" class="pv-row__meta-icon" />
            {{ typeItem.TEXT }}
          </span>
          <span v-if="groupName" class="pv-row__meta">{{ groupName }}</span>
          <span v-if="statusItem" class="pv-row__meta">
            <span class="form-toggle__dot" :class="statusItem.CLASS?.replace('text-', 'bg-')" />
            {{ statusItem.TEXT }}
          </span>
        </div>
      </section>

      <project-starter-setup v-if="isNew" ref="starterRef" v-model="starter" :systems="otherSystems" />

      <footer class="form-card__foot">
        <span v-if="!isNew && !dirty" class="form-card__state">{{ $t("noChanges") }}</span>
        <v-btn variant="text" rounded="lg" height="40" class="text-none" :to="backTo">
          {{ $t("Cancel") }}
        </v-btn>
        <v-btn
          type="submit"
          color="primary"
          variant="flat"
          rounded="lg"
          height="40"
          class="text-none"
          :loading="saving"
          :disabled="!isNew && !dirty"
        >
          {{ isNew ? $t("createSystem") : $t("Save") }}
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
const { t, locale } = useI18n();

const projectStore = useProjectStore();
const loginStore = useLoginStore();
const roleStore = useRoleStore();

const isNew = computed(() => route.params.id == "NEW");
const myForm = ref();
const starterRef = ref();
const saving = ref(false);
const txtNameLa = ref("");
const txtNameEn = ref("");
const txtIcon = ref("");
const groupId = ref<number | null>(null);
const rbStatus = ref("A");
const rbType = ref("W");
const itemSelected = ref<ProjectListModel>();
const starter = ref<{
  roleMode: "none" | "template" | "copy";
  sourceId: string | null;
  roleCodes: string[];
  managers: { USER_NAME: string; name: string; type: string }[];
}>({
  roleMode: "template",
  sourceId: null,
  roleCodes: [],
  managers: loginStore.loginUser?.USER_NAME ? [{ USER_NAME: loginStore.loginUser.USER_NAME, name: "", type: "D" }] : [],
});

const en = computed(() => locale.value == "en");
// The saved name in the chosen language
const itemName = computed(() =>
  en.value ? itemSelected.value?.PRO_NAME_EN || itemSelected.value?.PRO_NAME_LA : itemSelected.value?.PRO_NAME_LA
);
const previewIcon = computed(() => (isIconName(txtIcon.value) ? txtIcon.value : "gg:website"));
const backTo = computed(() =>
  isNew.value || !itemSelected.value ? "/project" : "/project/details/" + itemSelected.value.PRO_ID
);

// ---- Other systems: same names, icons in use, roles to copy ----
const otherSystems = computed(() => projectStore.getProjectList.filter((p) => p.PRO_ID != itemSelected.value?.PRO_ID));
const usedIcons = computed(() => projectStore.getProjectList.map((p) => p.PRO_ICON));
const dup = computed(() => sameNameSystems(projectStore.getProjectList, txtNameLa.value, txtNameEn.value, itemSelected.value?.PRO_ID));
const dupLa = computed(() => dup.value.la);
const dupEn = computed(() => dup.value.en);
const dupList = computed(() =>
  [
    { lang: "la", p: dupLa.value },
    { lang: "en", p: dupEn.value },
  ].filter((d): d is { lang: string; p: ProjectListModel } => !!d.p)
);

// ---- Preview of the row in the systems list ----
const typeItem = computed(() => projectStore.getProjectType.find((x) => x.CODE == rbType.value));
const statusItem = computed(() => projectStore.getProjectStatus.find((x) => x.CODE == rbStatus.value));
const groupName = computed(() => projectStore.getProjecGroup.find((g) => g.GROUP_ID == groupId.value)?.GROUP_NAME ?? "");

// ---- Unsaved changes ----
const snapshotNow = () => ({
  la: txtNameLa.value,
  en: txtNameEn.value,
  icon: txtIcon.value,
  group: groupId.value,
  status: rbStatus.value,
  type: rbType.value,
  starter: isNew.value ? JSON.stringify(starter.value) : "",
});
const loaded = ref(snapshotNow());
const dirty = computed(() => formChanged(loaded.value, snapshotNow()));
let leaving = false; // saved: let the page go without asking
onBeforeRouteLeave(() => {
  if (leaving || !dirty.value) return true;
  return nuxtApp
    .$openAlert("Q", t("leaveUnsaved"))
    .then(() => true)
    .catch(() => false);
});
const onBeforeUnload = (e: BeforeUnloadEvent) => {
  if (leaving || !dirty.value) return;
  e.preventDefault();
  e.returnValue = "";
};
onMounted(() => window.addEventListener("beforeunload", onBeforeUnload));
onBeforeUnmount(() => window.removeEventListener("beforeunload", onBeforeUnload));

onMounted(async () => {
  nuxtApp.$openLoading();
  // Always the full list: the home page keeps only the systems the user may see
  await Promise.all([projectStore.acGetProjectGroup({ status: "A" }), projectStore.acGetProjectList({ status: "", type: "" })]);
  nuxtApp.$closeLoading();
  if (isNew.value) {
    loaded.value = snapshotNow();
    return;
  }

  const item = projectStore.getProjectList.find((el) => el.PRO_ID == route.params.id);
  if (!item) {
    nuxtApp.$openAlert("E", t("noProjectInfo")).then(() => nuxtApp.$router.push("/project"));
    return;
  }
  itemSelected.value = item;
  txtNameLa.value = item.PRO_NAME_LA ?? "";
  txtNameEn.value = item.PRO_NAME_EN ?? "";
  txtIcon.value = item.PRO_ICON ?? "";
  rbType.value = item.PRO_TYPE || "W";
  rbStatus.value = item.PRO_STATUS || "A";
  groupId.value = item.GROUP_ID ?? null;
  loaded.value = snapshotNow();
});

const goTo = (path: string) => {
  leaving = true;
  nuxtApp.$router.push(path);
};

const onSave = async () => {
  const { valid } = await myForm.value.validate();
  if (!valid || (txtIcon.value && !isIconName(txtIcon.value))) return;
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
    action: isNew.value ? ACTION_CODE.INSERT : ACTION_CODE.UPDATE,
  });
  if (result.ERROR_CODE != "00") {
    saving.value = false;
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    return;
  }
  // The API answers the id of the saved system (the new one on INSERT)
  const id: string | undefined = result.DATA?.[0]?.PRO_ID ?? itemSelected.value?.PRO_ID;
  if (!isNew.value || !id) {
    saving.value = false;
    return goTo(id ? "/project/details/" + id : "/project");
  }
  const stop = await createStarter(id);
  saving.value = false;
  if (stop) await nuxtApp.$openAlert("E", stop);
  goTo("/project/details/" + id);
};

// Roles, then managers of the new system, one by one; stops at the first refusal and
// answers what to tell the user (empty when all went well)
const createStarter = async (id: string) => {
  const roles: StarterRole[] = starterRef.value?.rolesToCreate() ?? [];
  const steps: { label: string; run: () => Promise<ResponseModel> }[] = [
    ...roles.map((r) => ({
      label: `${en.value ? r.name_en : r.name_la} (${r.role_code})`,
      run: () => roleStore.acInsertRole({ project_id: id, ...r, action: ACTION_CODE.INSERT }),
    })),
    ...starter.value.managers.map((m) => ({
      label: m.name || m.USER_NAME,
      run: () =>
        projectStore.acInsertProjectManager({
          id: "",
          project_id: id,
          user_name: m.USER_NAME,
          mn_type: m.type,
          user: loginStore.loginUser?.USER_NAME,
          status: "A",
          action: ACTION_CODE.INSERT,
        }),
    })),
  ];
  let done = 0;
  for (const step of steps) {
    let result: ResponseModel;
    try {
      result = await step.run();
    } catch (err: any) {
      result = { ERROR_CODE: "", ERROR_DESC: String(err ?? ""), DATA: [] };
    }
    if (result.ERROR_CODE != "00") {
      return t("starterStopped", {
        id,
        done,
        total: steps.length,
        name: step.label,
        error: [result.ERROR_CODE, result.ERROR_DESC].filter(Boolean).join(": "),
      });
    }
    done++;
  }
  return "";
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
.form-warn {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 4px 0 16px;
  padding: 10px 12px;
  border: 1px solid rgb(var(--v-theme-warning), 0.5);
  border-radius: 8px;
  background: rgb(var(--v-theme-warning), 0.08);
  color: var(--color-text-strong);
  font-size: 13px;
}
.form-warn__icon {
  flex: 0 0 auto;
  color: rgb(var(--v-theme-warning));
}
.form-warn__link {
  color: var(--color-primary);
  font-weight: 600;
}
.pv-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  margin-bottom: 16px;
  padding: 12px 16px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface);
}
.pv-row__icon {
  display: grid;
  place-items: center;
  flex: 0 0 36px;
  height: 36px;
  border-radius: 8px;
  background: rgb(var(--v-theme-primary), 0.1);
  color: var(--color-primary);
}
.pv-row__name {
  display: flex;
  flex-direction: column;
  flex: 1 1 200px;
  min-width: 0;
}
.pv-row__la {
  font-weight: 600;
  color: var(--color-primary);
  overflow-wrap: anywhere;
}
.pv-row__en {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
  overflow-wrap: anywhere;
}
.pv-row__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.pv-row__meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text-strong);
}
.pv-row__meta-icon {
  color: var(--color-text-subtle);
}
.form-card__state {
  margin-right: auto;
  align-self: center;
  font-size: var(--font-size-small);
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
