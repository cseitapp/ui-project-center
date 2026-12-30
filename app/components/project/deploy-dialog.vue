<template>
  <!-- Add or edit one deployment of a system (PROJECT_DEPLOY row) -->
  <v-dialog v-model="open" max-width="640" scrollable>
    <v-card rounded="lg">
      <v-card-title class="deploy-form__head">
        <span>{{ props.item ? $t("editDeploy") : $t("addDeploy") }}</span>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Cancel')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </v-card-title>
      <v-divider />
      <v-card-text>
      <v-form ref="myForm" class="pt-2">
        <v-row dense>
          <v-col cols="12">
            <p class="deploy-form__label">{{ $t("environment") }}</p>
            <v-btn-toggle
              v-model="form.env"
              mandatory
              variant="outlined"
              color="primary"
              rounded="lg"
              density="comfortable"
              divided
              class="mb-4"
            >
              <v-btn v-for="e in projectStore.getDeployEnvs" :key="e.CODE" :value="e.CODE">
                {{ e.TEXT }}
              </v-btn>
            </v-btn-toggle>
          </v-col>
          <v-col cols="12">
            <v-select
              v-model="form.deploy_type"
              :items="projectStore.getDeployTypes"
              item-title="TEXT"
              item-value="CODE"
              :label="$t('deployType')"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              color="primary"
              :rules="[(v) => $selectionRule(v)]"
            />
          </v-col>
          <v-col cols="12">
            <v-text-field
              v-model.trim="form.url"
              :label="$t('deployUrl')"
              placeholder="https://"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              color="primary"
              :rules="[urlRule]"
            />
          </v-col>

          <v-col cols="12" sm="3">
            <v-select
              v-model="form.protocol"
              :items="['HTTPS', 'HTTP']"
              :label="$t('protocol')"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              color="primary"
              clearable
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.trim="form.server"
              :label="$t('server')"
              placeholder="10.0.0.15"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              color="primary"
            />
          </v-col>
          <v-col cols="12" sm="3">
            <v-text-field
              v-model.trim="form.port"
              :label="$t('port')"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              color="primary"
              inputmode="numeric"
              maxlength="10"
            />
          </v-col>

          <v-col cols="12" sm="6">
            <v-text-field
              v-model.trim="form.version"
              :label="$t('version')"
              placeholder="1.0.0"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              color="primary"
              maxlength="50"
            />
          </v-col>
          <v-col cols="12" sm="6" class="d-flex align-center">
            <v-switch
              v-model="form.status"
              true-value="A"
              false-value="U"
              color="primary"
              inset
              hide-details
              :label="form.status == 'A' ? $t('Active') : $t('Unactive')"
            />
          </v-col>

          <v-col cols="12">
            <v-textarea
              v-model="form.note"
              :label="$t('note')"
              :hint="$t('noSecretHint')"
              persistent-hint
              rows="2"
              auto-grow
              variant="outlined"
              density="comfortable"
              rounded="lg"
              color="primary"
              maxlength="1000"
            />
          </v-col>
        </v-row>
      </v-form>
      </v-card-text>
      <v-divider />
      <v-card-actions class="px-4 py-3">
        <v-spacer />
        <v-btn variant="text" rounded="lg" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" :loading="saving" @click="onSave">
          {{ $t("Save") }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ projectId: string; item?: ProjectDeployModel | null }>();
const emit = defineEmits<{ saved: [] }>();
const open = defineModel<boolean>({ default: false });

const nuxtApp: any = useNuxtApp();
const { t } = useI18n();
const projectStore = useProjectStore();
const utilStore = useUtilStore();

const myForm = ref();
const saving = ref(false);
const blank = () => ({
  deploy_type: null as string | null,
  env: "PROD",
  url: "",
  protocol: "HTTPS" as string | null,
  server: "",
  port: "",
  version: "",
  note: "",
  status: "A",
});
const form = ref(blank());

watch(open, (isOpen) => {
  if (!isOpen) return;
  const it = props.item;
  form.value = it
    ? {
        deploy_type: it.DEPLOY_TYPE,
        env: it.ENV,
        url: it.URL ?? "",
        protocol: it.PROTOCOL,
        server: it.SERVER ?? "",
        port: it.PORT ?? "",
        version: it.VERSION ?? "",
        note: it.NOTE ?? "",
        status: it.STATUS || "A",
      }
    : blank();
});

// Same rule as the API: the URL is shown as a link, so only web addresses
const urlRule = (v: string) => !v || /^https?:\/\/\S+$/i.test(v) || t("urlRule");

const onSave = async () => {
  const { valid } = await myForm.value.validate();
  if (!valid) return;
  saving.value = true;
  const result: ResponseModel = await projectStore.acInsertProjectDeploy({
    ...form.value,
    id: props.item?.ID,
    project_id: props.projectId,
    user: useLoginStore().loginUser?.USER_NAME,
    action: props.item ? utilStore.getActnoCode.UPDATE : utilStore.getActnoCode.INSERT,
  });
  saving.value = false;
  if (result.ERROR_CODE == "00") {
    open.value = false;
    emit("saved");
  } else {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
  }
};
</script>

<style scoped>
.deploy-form__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text-strong);
}
.deploy-form__label {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
  margin-bottom: 4px;
}
</style>
