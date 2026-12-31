<template>
  <!-- The passcode types this system uses. Branch managers and assistants manage only these. -->
  <project-detail-section :title="$t('passcodeTypesTitle')" :hint="$t('passcodeTypesHint')">
    <template v-if="props.canEdit && !editing" #action>
      <v-btn variant="outlined" rounded="lg" class="text-none section-btn" @click="onEdit">
        <Icon name="material-symbols:edit-outline-rounded" size="1.1rem" class="mr-1" />
        {{ $t("edit") }}
      </v-btn>
    </template>

    <!-- Editing: every active type, ticked when the system uses it -->
    <div v-if="editing" class="types-edit">
      <p v-if="allTypes.length == 0" class="types-none">{{ $t("noPasscodeTypes") }}</p>
      <div v-else class="types-edit__list">
        <v-checkbox
          v-for="ty in allTypes"
          :key="ty.TYPE_CODE"
          v-model="picked"
          :value="ty.TYPE_CODE"
          color="primary"
          density="compact"
          hide-details
        >
          <template #label>
            <span class="type__code">{{ ty.TYPE_CODE }}</span>
            <span v-if="ty.TYPE_NAME && ty.TYPE_NAME != ty.TYPE_CODE" class="type__name">{{ ty.TYPE_NAME }}</span>
          </template>
        </v-checkbox>
      </div>
      <div class="types-edit__foot">
        <v-btn variant="text" rounded="lg" class="text-none" @click="editing = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :loading="saving" @click="onSave">
          {{ $t("Save") }}
        </v-btn>
      </div>
    </div>

    <div v-else-if="types.length" class="types">
      <span v-for="ty in types" :key="ty.TYPE_CODE" class="type">
        <Icon name="material-symbols:password-rounded" size="1rem" class="type__icon" />
        <span class="type__code">{{ ty.TYPE_CODE }}</span>
        <span v-if="ty.TYPE_NAME && ty.TYPE_NAME != ty.TYPE_CODE" class="type__name">{{ ty.TYPE_NAME }}</span>
      </span>
    </div>
    <p v-else class="types-none">
      <Icon name="material-symbols:password-rounded" size="1.1rem" />
      {{ $t("passcodeTypesNone") }}
    </p>
  </project-detail-section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ projectId: string; canEdit: boolean }>();
const emit = defineEmits<{ count: [n: number] }>();

const nuxtApp: any = useNuxtApp();
const { t } = useI18n();
const passcodeStore = usePasscodeStore();

const types = ref<ProjectPasscodeTypeModel[]>([]);
const editing = ref(false);
const picked = ref<string[]>([]);
const saving = ref(false);
const allTypes = computed(() => passcodeStore.getPasscodeTypeList);

const load = async () => {
  const result: ResponseModel = await projectService.passcodeTypes({ project_id: props.projectId });
  // Before the passcode SQL is in, the API answers an error: show none rather than an alert
  types.value = result.ERROR_CODE == "00" ? dataOf<ProjectPasscodeTypeModel>(result) : [];
  emit("count", types.value.length);
};
watch(() => props.projectId, load, { immediate: true });

const onEdit = async () => {
  if (allTypes.value.length == 0) await passcodeStore.acGetPasscodeType({ status: "A" });
  picked.value = types.value.map((ty) => ty.TYPE_CODE);
  editing.value = true;
};

const onSave = async () => {
  if (saving.value) return;
  saving.value = true;
  const result: ResponseModel = await projectService.savePasscodeTypes({
    project_id: props.projectId,
    type_codes: picked.value.join(","),
  });
  saving.value = false;
  if (result.ERROR_CODE != "00") {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    return;
  }
  editing.value = false;
  nuxtApp.$openAlert("S", t("passcodeTypesSaved"));
  load();
};
</script>

<style scoped>
.section-btn {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.types {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 16px 18px;
}
.type {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 10px;
  border: 1px solid var(--color-line-strong);
  border-radius: 8px;
  background: var(--color-surface);
}
.type__icon {
  color: var(--color-text-subtle);
}
.type__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-strong);
}
.type__name {
  margin-left: 6px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.types-none {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 20px 18px;
  color: var(--color-text-subtle);
}
.types-edit {
  padding: 8px 18px 12px;
}
.types-edit__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 0 16px;
}
.types-edit__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--color-line);
  margin-top: 8px;
}
</style>
