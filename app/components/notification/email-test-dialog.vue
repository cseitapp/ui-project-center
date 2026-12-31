<template>
  <!-- A fixed test message to one person's address in the employee record: checks that the
       API's mail account can still send. Nothing of the message is typed here. -->
  <v-dialog v-model="open" max-width="480" :fullscreen="phone" :persistent="sending">
    <v-card rounded="lg" class="et">
      <header class="et__head">
        <h2 class="et__title">{{ $t("sendTestEmail") }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" :disabled="sending" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <v-card-text class="et__body">
        <v-autocomplete
          v-model="userName"
          :items="items"
          :label="$t('person')"
          :no-data-text="$t('noMatch')"
          :disabled="sending"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          hide-details
          auto-select-first
        />
        <p class="et__hint">{{ $t("sendTestEmailHint") }}</p>
      </v-card-text>
      <footer class="et__foot">
        <v-btn variant="outlined" rounded="lg" class="text-none et__neutral" :disabled="sending" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :disabled="!userName" :loading="sending" @click="onSend">
          <Icon name="material-symbols:send-outline-rounded" size="1.1rem" class="mr-1 et__send-icon" />
          {{ $t("sendTest") }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const props = defineProps<{
  people: { USER_NAME: string; FULL_NAME_LA?: string | null; FULL_NAME_EN?: string | null }[];
}>();

const nuxtApp: any = useNuxtApp();
const { t, locale } = useI18n();
const { xs: phone } = useDisplay();
const loginStore = useLoginStore();

const open = ref(false);
const userName = ref<string | null>(null);
const sending = ref(false);

const nameOf = (p: { USER_NAME: string; FULL_NAME_LA?: string | null; FULL_NAME_EN?: string | null }) =>
  (locale.value == "en" ? p.FULL_NAME_EN || p.FULL_NAME_LA : p.FULL_NAME_LA) || p.USER_NAME;
const items = computed(() => {
  const seen = new Map<string, string>();
  for (const p of props.people) {
    const k = (p.USER_NAME ?? "").toUpperCase();
    if (k && !seen.has(k)) seen.set(k, `${nameOf(p)} · ${k}`);
  }
  return [...seen].map(([value, title]) => ({ value, title }));
});

const show = () => {
  userName.value = loginStore.loginUser?.USER_NAME?.toUpperCase() ?? null;
  sending.value = false;
  open.value = true;
};
defineExpose({ show });

const onSend = async () => {
  if (!userName.value) return;
  sending.value = true;
  const result = (await notificationService.testEmail({
    user_name: userName.value,
    action_by: loginStore.loginUser?.USER_NAME,
  })) as ResponseModel;
  sending.value = false;
  if (result.ERROR_CODE != "00") {
    const why = result.ERROR_CODE == "03" ? t("testEmailNoAddress") : result.ERROR_DESC;
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + why);
    return;
  }
  open.value = false;
  nuxtApp.$openAlert("S", t("testEmailSent", { email: (result.DATA?.[0] as any)?.EMAIL ?? "" }));
};
</script>

<style scoped>
.et__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 8px 24px;
}
.et__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.et__body {
  padding: 8px 24px 16px !important;
}
.et__hint {
  margin-top: 10px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.et__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 24px 20px;
  border-top: 1px solid var(--color-line);
}
.et__send-icon {
  color: inherit;
}
.et__neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
</style>
