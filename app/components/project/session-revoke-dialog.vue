<template>
  <!-- Ends one session, every session of one person, or every session of the system.
       A reason is required; it goes into the session and the action log. -->
  <v-dialog v-model="open" max-width="520" :fullscreen="phone">
    <v-card rounded="lg" class="rv-dialog">
      <header class="rv-dialog__head">
        <h2 class="rv-dialog__title">{{ title }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <v-card-text class="rv-dialog__body">
        <p class="rv-dialog__what">{{ what }}</p>
        <p class="rv-dialog__hint">{{ $t("revokeHint") }}</p>
        <v-textarea
          v-model="reason"
          :label="$t('revokeReason')"
          :counter="MAX"
          :maxlength="MAX"
          :rules="[(v: string) => !!(v ?? '').trim() || $t('revokeReasonRequired')]"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          color="primary"
          rows="3"
          auto-grow
          autofocus
          class="mt-4"
        />
      </v-card-text>
      <footer class="rv-dialog__foot">
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="error" variant="flat" rounded="lg" class="text-none" :disabled="!reason.trim()" @click="onRevoke">
          {{ $t("revokeConfirm") }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

// one: a session; user: every session of one person; all: every session of the system
export type RevokeTarget =
  | { kind: "one"; session: SessionModel; name: string }
  | { kind: "user"; userName: string; name: string; count: number }
  | { kind: "all"; count: number };

const props = defineProps<{ projectId: string }>();
const emit = defineEmits<{ done: [] }>();

const MAX = 150;
const nuxtApp: any = useNuxtApp();
const { t } = useI18n();
const { xs: phone } = useDisplay();
const sessionStore = useSessionStore();

const open = ref(false);
const target = ref<RevokeTarget | null>(null);
const reason = ref("");

const title = computed(() => {
  const x = target.value;
  if (!x) return "";
  return x.kind == "one" ? t("revokeSession") : x.kind == "user" ? t("revokeUserSessions") : t("revokeAllSessions");
});
const what = computed(() => {
  const x = target.value;
  if (!x) return "";
  if (x.kind == "one") return t("revokeOneWhat", { name: x.name, ip: x.session.IP_ADDRESS || "—", at: x.session.CREATED_AT });
  if (x.kind == "user") return t("revokeUserWhat", { name: x.name, n: x.count }, x.count);
  return t("revokeAllWhat", { n: x.count }, x.count);
});

const show = (x: RevokeTarget) => {
  target.value = x;
  reason.value = "";
  open.value = true;
};
defineExpose({ show });

const onRevoke = async () => {
  const x = target.value;
  if (!x || !reason.value.trim()) return;
  nuxtApp.$openLoading();
  const result: ResponseModel = await sessionStore.acRevokeSession({
    project_id: props.projectId,
    session_id: x.kind == "one" ? x.session.SESSION_ID : "",
    user_name: x.kind == "user" ? x.userName : "",
    reason: reason.value.trim(),
  });
  nuxtApp.$closeLoading();
  if (result.ERROR_CODE != "00") {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    return;
  }
  open.value = false;
  const n = Number(result.DATA?.[0]?.COUNT ?? 0);
  nuxtApp.$openAlert("S", t("revokeDone", { n }, n)).then(() => emit("done"));
};
</script>

<style scoped>
.rv-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 8px 24px;
}
.rv-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.rv-dialog__body {
  padding: 4px 24px 8px !important;
}
.rv-dialog__what {
  color: var(--color-text-strong);
  font-weight: 600;
}
.rv-dialog__hint {
  margin-top: 6px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.rv-dialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px 16px;
}
</style>
