<template>
  <!-- One person's push switches in one system, changed for them by an admin.
       Each switch saves at once (SET_USER_PUSH) and is logged. -->
  <v-dialog v-model="open" max-width="480" :fullscreen="phone">
    <v-card rounded="lg" class="pp">
      <header class="pp__head">
        <h2 class="pp__title">{{ $t("pushForPerson") }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <v-card-text class="pp__body">
        <v-autocomplete
          v-model="userName"
          :items="peopleItems"
          :label="$t('person')"
          :disabled="locked"
          :no-data-text="$t('noMatch')"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          auto-select-first
        />
        <p class="pp__hint">{{ $t("pushForPersonHint") }}</p>

        <ul v-if="userName" class="pp-list">
          <li v-for="s in switches" :key="s.code" class="pp-row">
            <span class="pp-row__text">
              <span class="pp-row__name">{{ codeName(s.code) }}</span>
              <span class="pp-row__code">{{ s.code }}</span>
            </span>
            <v-switch
              :model-value="s.on"
              :loading="busy == s.code"
              :disabled="!!busy"
              :aria-label="codeName(s.code)"
              color="primary"
              density="compact"
              hide-details
              inset
              @update:model-value="onSwitch(s.code, !!$event)"
            />
          </li>
        </ul>
      </v-card-text>
      <footer class="pp__foot">
        <v-btn variant="outlined" rounded="lg" class="text-none pp__neutral" @click="open = false">{{ $t("Close") }}</v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const props = defineProps<{
  projectId: string;
  codes: NotificationCodeModel[];
  settings: PushSettingModel[];
  people: { USER_NAME: string; FULL_NAME_LA?: string | null; FULL_NAME_EN?: string | null }[];
}>();
const emit = defineEmits<{ changed: [] }>();

const nuxtApp: any = useNuxtApp();
const { locale } = useI18n();
const { xs: phone } = useDisplay();
const loginStore = useLoginStore();

const open = ref(false);
const userName = ref<string | null>(null);
const locked = ref(false);
const busy = ref("");

const nameOf = (p: { USER_NAME: string; FULL_NAME_LA?: string | null; FULL_NAME_EN?: string | null }) =>
  (locale.value == "en" ? p.FULL_NAME_EN || p.FULL_NAME_LA : p.FULL_NAME_LA) || p.USER_NAME;
const peopleItems = computed(() => {
  const seen = new Map<string, string>();
  for (const p of props.people) {
    const k = p.USER_NAME.toUpperCase();
    if (!seen.has(k)) seen.set(k, `${nameOf(p)} · ${k}`);
  }
  return [...seen].map(([value, title]) => ({ value, title }));
});
const codeName = (code: string) => props.codes.find((c) => normCode(c.NOTI_CODE) == normCode(code))?.NOTI_NAME || code;
const switches = computed(() => (userName.value ? switchesOf(props.codes, props.settings, userName.value) : []));

// user: open for that person (from the list); none: pick someone
const show = (user?: string) => {
  userName.value = user ? user.toUpperCase() : null;
  locked.value = !!user;
  busy.value = "";
  open.value = true;
};
defineExpose({ show });

const onSwitch = async (code: string, on: boolean) => {
  if (!userName.value) return;
  busy.value = code;
  const result: ResponseModel = await notificationService.setPush({
    user_name: userName.value,
    project_id: props.projectId,
    code,
    on,
    // The server sets this from the session; sent for setups with the permission check off
    action_by: loginStore.loginUser?.USER_NAME,
  });
  busy.value = "";
  if (result.ERROR_CODE != "00") {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    return;
  }
  emit("changed");
};
</script>

<style scoped>
.pp__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 8px 24px;
}
.pp__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.pp__body {
  padding: 8px 24px 16px !important;
}
.pp__hint {
  margin: -4px 0 12px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.pp-list {
  list-style: none;
  border: 1px solid var(--color-line);
  border-radius: 8px;
}
.pp-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 8px 4px 14px;
  border-bottom: 1px solid var(--color-line);
}
.pp-row:last-child {
  border-bottom: 0;
}
.pp-row__text {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.pp-row__name {
  color: var(--color-text-strong);
}
.pp-row__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  color: var(--color-text-subtle);
}
.pp__foot {
  display: flex;
  justify-content: flex-end;
  padding: 12px 24px 20px;
  border-top: 1px solid var(--color-line);
}
.pp__neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
</style>
