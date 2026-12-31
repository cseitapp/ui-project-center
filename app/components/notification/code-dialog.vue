<template>
  <!-- Add or edit a notification group: its Android channel and whether it is in use.
       GENERAL is the fallback group, so it always stays on. -->
  <v-dialog v-model="open" max-width="480" :fullscreen="phone">
    <v-card rounded="lg" class="nc">
      <header class="nc__head">
        <h2 class="nc__title">{{ editing ? $t("editNotificationGroup") : $t("addNotificationGroup") }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>

      <v-card-text class="nc__body">
        <v-form ref="form" @submit.prevent="onSave">
          <v-text-field
            v-model="code"
            :label="$t('code')"
            :disabled="editing"
            :hint="editing ? $t('groupCodeLocked') : $t('groupCodeHint')"
            persistent-hint
            :rules="[(v: string) => isGroupCode(v) || $t('groupCodeHint')]"
            maxlength="15"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            class="nc__mono"
            autofocus
            @update:model-value="code = normCode($event)"
          />
          <v-text-field
            v-model="name"
            :label="$t('notificationGroupName')"
            :rules="[(v: string) => !!(v ?? '').trim() || $t('required')]"
            :counter="200"
            maxlength="200"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            class="mt-2"
          />
          <v-text-field
            v-model="channel"
            :label="$t('androidChannel')"
            :hint="$t('androidChannelHint')"
            persistent-hint
            :rules="[(v: string) => isChannelId(v) || $t('androidChannelRule')]"
            maxlength="50"
            placeholder="cse_general"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            class="mt-2 nc__mono"
          />
          <v-switch
            v-model="active"
            :disabled="isGeneral"
            color="primary"
            density="compact"
            hide-details
            inset
            class="mt-3"
          >
            <template #label>
              <span class="nc-switch">
                <span>{{ active ? $t("statusOn") : $t("statusOff") }}</span>
                <span class="nc-switch__hint">{{ isGeneral ? $t("generalAlwaysOn") : active ? $t("notificationGroupOnHint") : $t("notificationGroupOffHint") }}</span>
              </span>
            </template>
          </v-switch>
          <p v-if="error" class="nc__error" role="alert">
            <Icon name="material-symbols:error-outline-rounded" size="1rem" />
            {{ error }}
          </p>
          <button type="submit" hidden />
        </v-form>
      </v-card-text>

      <footer class="nc__foot">
        <v-btn variant="outlined" rounded="lg" class="text-none nc__neutral" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :loading="saving" @click="onSave">
          {{ $t("Save") }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";

const emit = defineEmits<{ saved: [] }>();

const nuxtApp: any = useNuxtApp();
const { xs: phone } = useDisplay();
const loginStore = useLoginStore();

const open = ref(false);
const form = ref();
const editing = ref(false);
const code = ref("");
const name = ref("");
const channel = ref("");
const active = ref(true);
const error = ref("");
const saving = ref(false);
const isGeneral = computed(() => normCode(code.value) == "GENERAL");

const show = (c: NotificationCodeModel | null) => {
  editing.value = !!c;
  code.value = c?.NOTI_CODE ?? "";
  name.value = c?.NOTI_NAME ?? "";
  channel.value = c?.CHANNEL_ID ?? "";
  active.value = c ? (c.NOTI_STATUS ?? "A") == "A" : true;
  error.value = "";
  open.value = true;
  nextTick(() => form.value?.resetValidation());
};
defineExpose({ openAdd: () => show(null), openEdit: (c: NotificationCodeModel) => show(c) });

const onSave = async () => {
  if (saving.value) return;
  const { valid } = await form.value.validate();
  if (!valid) return;
  saving.value = true;
  const result: ResponseModel = await notificationService.saveCode({
    code: normCode(code.value),
    name: name.value.trim(),
    status: active.value || isGeneral.value ? "A" : "U",
    channel: channel.value.trim(),
    user: loginStore.loginUser?.USER_NAME,
    action: editing.value ? ACTION_CODE.UPDATE : ACTION_CODE.INSERT,
  });
  saving.value = false;
  if (result.ERROR_CODE != "00") {
    error.value = result.ERROR_CODE + ": " + result.ERROR_DESC;
    return;
  }
  open.value = false;
  nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(() => emit("saved"));
};
</script>

<style scoped>
.nc__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 8px 24px;
}
.nc__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.nc__body {
  padding: 8px 24px 16px !important;
}
.nc__mono :deep(input) {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
}
.nc-switch {
  display: flex;
  flex-direction: column;
  margin-left: 8px;
}
.nc-switch__hint {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.nc__error {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  color: rgb(var(--v-theme-error));
  font-size: var(--font-size-small);
}
.nc__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 24px 20px;
  border-top: 1px solid var(--color-line);
}
.nc__neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
</style>
