<template>
  <!-- Turn email on for several people of a system at once (SET_USER_EMAIL, logged per person) -->
  <v-dialog v-model="open" max-width="520" :fullscreen="phone" :persistent="saving">
    <v-card rounded="lg" class="ea">
      <header class="ea__head">
        <h2 class="ea__title">{{ $t("addRecipients") }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" :disabled="saving" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <v-card-text class="ea__body">
        <p v-if="items.length == 0" class="ea__done">
          <Icon name="material-symbols:check-circle-outline-rounded" size="1.1rem" />
          {{ $t("everyoneReceivesEmail") }}
        </p>
        <template v-else>
          <v-autocomplete
            v-model="picked"
            :items="items"
            :label="$t('emailPeople')"
            :no-data-text="$t('noMatch')"
            :disabled="saving"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            multiple
            chips
            closable-chips
            clear-on-select
            hide-details
          />
          <div class="ea__row">
            <p class="ea__hint">{{ $t("addRecipientsHint") }}</p>
            <v-btn variant="text" color="primary" rounded="lg" class="text-none" :disabled="saving" @click="toggleAll">
              {{ picked.length == items.length ? $t("clearSelection") : $t("selectAllN", { n: items.length }) }}
            </v-btn>
          </div>
        </template>
      </v-card-text>
      <footer class="ea__foot">
        <v-btn variant="outlined" rounded="lg" class="text-none ea__neutral" :disabled="saving" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :disabled="picked.length == 0" :loading="saving" @click="onSave">
          {{ $t("addNPeople", { n: picked.length }, picked.length) }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const props = defineProps<{
  projectId: string;
  people: { USER_NAME: string; FULL_NAME_LA?: string | null; FULL_NAME_EN?: string | null }[];
  rows: EmailSettingModel[];
}>();
const emit = defineEmits<{ changed: [] }>();

const nuxtApp: any = useNuxtApp();
const { t, locale } = useI18n();
const { xs: phone } = useDisplay();
const loginStore = useLoginStore();

const open = ref(false);
const picked = ref<string[]>([]);
const saving = ref(false);

const nameOf = (p: { USER_NAME: string; FULL_NAME_LA?: string | null; FULL_NAME_EN?: string | null }) =>
  (locale.value == "en" ? p.FULL_NAME_EN || p.FULL_NAME_LA : p.FULL_NAME_LA) || p.USER_NAME;
const items = computed(() =>
  notReceiving(props.people, props.rows).map((p) => ({ value: p.USER_NAME.toUpperCase(), title: `${nameOf(p)} · ${p.USER_NAME.toUpperCase()}` }))
);
const toggleAll = () => (picked.value = picked.value.length == items.value.length ? [] : items.value.map((i) => i.value));

const show = () => {
  picked.value = [];
  saving.value = false;
  open.value = true;
};
defineExpose({ show });

const onSave = async () => {
  saving.value = true;
  const result = (await notificationService.setEmail({
    user_names: userNamesParam(picked.value),
    project_id: props.projectId,
    on: true,
    action_by: loginStore.loginUser?.USER_NAME,
  })) as ResponseModel & { COUNT?: number };
  saving.value = false;
  if (result.ERROR_CODE != "00") {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    return;
  }
  open.value = false;
  emit("changed");
  const n = result.COUNT ?? picked.value.length;
  nuxtApp.$openAlert("S", t("recipientsAdded", { n }, n));
};
</script>

<style scoped>
.ea__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 8px 24px;
}
.ea__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.ea__body {
  padding: 8px 24px 16px !important;
}
.ea__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
}
.ea__hint {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
  padding-top: 8px;
}
.ea__done {
  display: flex;
  align-items: center;
  gap: 6px;
  color: rgb(var(--v-theme-success));
}
.ea__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 24px 20px;
  border-top: 1px solid var(--color-line);
}
.ea__neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
</style>
