<template>
  <!-- Closes a system with a reason people see when they log in, or edits that notice while it is closed.
       Closing ends the system's sessions, except those of its ADMIN and DEV roles. -->
  <v-dialog v-model="open" max-width="520" :fullscreen="phone">
    <v-card v-if="item" rounded="lg" class="cd">
      <header class="cd__head">
        <h2 class="cd__title">
          {{ editing ? $t("editCloseNotice") : $t("closeSystemTitle", { name: nameOf(item) }) }}
        </h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <v-card-text class="cd__body">
        <v-textarea
          v-model="reason"
          :label="$t('closeReason')"
          :hint="$t('closeReasonHint')"
          persistent-hint
          :counter="CLOSE_REASON_MAX"
          :maxlength="CLOSE_REASON_MAX"
          variant="outlined"
          rounded="lg"
          rows="3"
          auto-grow
          autofocus
        />
        <v-text-field
          v-model="reopenAt"
          type="datetime-local"
          :label="$t('reopenAt')"
          :hint="$t('reopenAtHint')"
          persistent-hint
          :min="minLocal"
          :error-messages="reopenValid ? [] : [$t('reopenAtPast')]"
          variant="outlined"
          rounded="lg"
          clearable
          class="mt-4"
        />

        <p v-if="!editing" class="cd__note">
          <Icon name="material-symbols:info-outline-rounded" size="1.15rem" />
          <span>
            {{ sessions == null ? $t("closeEndsSessions") : $t("closeEndsSessionsN", { n: sessions }, sessions) }}
          </span>
        </p>
      </v-card-text>
      <footer class="cd__foot">
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn
          :color="editing ? 'primary' : 'error'"
          variant="flat"
          rounded="lg"
          class="text-none"
          :disabled="!canSave"
          :loading="saving"
          @click="onSave"
        >
          {{ editing ? $t("Save") : $t("closeSystem") }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const emit = defineEmits<{ saved: [] }>();

const nuxtApp: any = useNuxtApp();
const { t, locale } = useI18n();
const { xs: phone } = useDisplay();
const loginStore = useLoginStore();

const open = ref(false);
const item = ref<ProjectListModel | null>(null);
const sessions = ref<number | null>(null);
const reason = ref("");
const reopenAt = ref<string | null>("");
const minLocal = ref("");
const saving = ref(false);

const editing = computed(() => isClosed(item.value));
const nameOf = (p: ProjectListModel) => (locale.value == "en" ? p.PRO_NAME_EN || p.PRO_NAME_LA : p.PRO_NAME_LA);
const reopenValid = computed(() => reopenOk(reopenAt.value, new Date()));
const canSave = computed(() => !!reason.value.trim() && reopenValid.value && !saving.value);

// activeSessions: from /project/stats, or null when unknown
const show = (p: ProjectListModel, activeSessions: number | null) => {
  item.value = p;
  sessions.value = activeSessions;
  reason.value = isClosed(p) ? (p.CLOSE_REASON ?? "") : "";
  reopenAt.value = isClosed(p) ? reopenLocal(p.REOPEN_AT) : "";
  minLocal.value = minReopenLocal(new Date());
  open.value = true;
};
defineExpose({ show });

const onSave = async () => {
  if (!item.value || !canSave.value) return;
  saving.value = true;
  const result: ResponseModel = await projectService.close({
    project_id: item.value.PRO_ID,
    close: "Y",
    reason: reason.value.trim(),
    reopen_at: reopenParam(reopenAt.value),
    // The server sets this from the session; sent for setups with the permission check off
    user: loginStore.loginUser?.USER_NAME,
  });
  saving.value = false;
  if (result.ERROR_CODE != "00") {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    return;
  }
  const n = Number(result.DATA?.[0]?.COUNT ?? 0);
  const wasEditing = editing.value;
  open.value = false;
  emit("saved");
  nuxtApp.$openAlert("S", wasEditing ? t("closeNoticeSaved") : t("systemClosedN", { n }, n));
};
</script>

<style scoped>
.cd__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 8px 24px;
}
.cd__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.cd__body {
  padding: 8px 24px 8px !important;
}
.cd__note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 16px;
  padding: 10px 12px;
  border: 1px solid var(--color-line);
  border-radius: 8px;
  background: var(--color-surface-page);
  color: var(--color-text-subtle);
}
.cd__note .iconify,
.cd__note svg {
  flex: none;
  margin-top: 2px;
}
.cd__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px 16px;
}
</style>
