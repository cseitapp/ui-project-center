<template>
  <!-- Reset a user's password (ADMIN) or change it with the old password. Opened from the users page. -->
  <v-dialog v-model="open" max-width="480" :fullscreen="phone" scrollable>
    <v-card rounded="lg" class="pw-dialog">
      <header class="pw-dialog__head">
        <h2 class="pw-dialog__title">{{ mode == "reset" ? $t("resetPassword") : $t("changePassword") }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>

      <v-card-text class="pw-dialog__body">
        <div v-if="item" class="pw-person">
          <base-avatar :picture="item.PICTURE" size="40" />
          <div class="pw-person__text">
            <span class="pw-person__name">{{ personName }}</span>
            <span class="pw-person__meta"><span class="pw-code">{{ item.USER_NAME }}</span></span>
            <span v-if="place" class="pw-person__meta">{{ place }}</span>
          </div>
        </div>

        <v-form ref="form" @submit.prevent="onSubmit">
          <v-text-field
            v-if="mode == 'change'"
            v-model="oldPw"
            :label="$t('enterOldPassword')"
            :type="show ? 'text' : 'password'"
            :rules="[(v: string) => !!v || $t('pleaseFillAll')]"
            autocomplete="current-password"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            color="primary"
            class="mb-2"
          />
          <v-text-field
            v-model="pw"
            :label="$t('enterNewPassword')"
            :type="show ? 'text' : 'password'"
            :rules="[(v: string) => (v ?? '').length >= 6 || $t('passwordTooShort')]"
            autocomplete="new-password"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            color="primary"
            class="mb-2"
          />
          <v-text-field
            v-model="again"
            :label="$t('confirmNewPassword')"
            :type="show ? 'text' : 'password'"
            :rules="[(v: string) => v == pw || $t('passwordMismatch')]"
            autocomplete="new-password"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            color="primary"
          />
          <v-checkbox v-model="show" :label="$t('showPassword')" color="primary" density="compact" hide-details />
          <p v-if="error" class="pw-error" role="alert">
            <Icon name="material-symbols:error-outline-rounded" size="1rem" />
            {{ error }}
          </p>
          <button type="submit" hidden />
        </v-form>
      </v-card-text>

      <footer class="pw-dialog__foot">
        <v-btn variant="outlined" rounded="lg" class="text-none pw-neutral" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :loading="saving" @click="onSubmit">
          {{ mode == "reset" ? $t("resetPassword") : $t("changePassword") }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

type Mode = "reset" | "change";
const emit = defineEmits<{ saved: [] }>();

const { t, locale } = useI18n();
const { xs: phone } = useDisplay();
const nuxtApp: any = useNuxtApp();
const userStore = useUserStore();
const loginStore = useLoginStore();

const open = ref(false);
const mode = ref<Mode>("reset");
const item = ref<UserLoginModel | null>(null);
const form = ref();
const oldPw = ref("");
const pw = ref("");
const again = ref("");
const show = ref(false);
const error = ref("");
const saving = ref(false);

const en = computed(() => locale.value == "en");
const personName = computed(() =>
  item.value ? (en.value && item.value.FULL_NAME_EN) || item.value.FULL_NAME_LA || item.value.USER_NAME : ""
);
const place = computed(() => {
  const i = item.value;
  if (!i) return "";
  return [en.value ? i.BR_NAME_EN || i.BR_NAME : i.BR_NAME, en.value ? i.SEC_NAME_EN || i.SEC_NAME : i.SEC_NAME]
    .filter(Boolean)
    .join(" · ");
});

function show_(m: Mode, row: UserLoginModel) {
  mode.value = m;
  item.value = row;
  oldPw.value = pw.value = again.value = "";
  show.value = false;
  error.value = "";
  open.value = true;
  nextTick(() => form.value?.resetValidation());
}
defineExpose({
  openReset: (row: UserLoginModel) => show_("reset", row),
  openChange: (row: UserLoginModel) => show_("change", row),
});

async function onSubmit() {
  if (saving.value) return;
  const { valid } = await form.value.validate();
  if (!valid) return;
  if (mode.value == "change" && oldPw.value == pw.value) {
    error.value = t("passwordSameAsOld");
    return;
  }
  const base = {
    user_name: item.value?.USER_NAME,
    new_password: pw.value,
    confirm_password: again.value,
    action_by: loginStore.loginUser?.USER_NAME,
  };
  saving.value = true;
  const result: ResponseModel =
    mode.value == "reset"
      ? await userStore.acResetPasswordUserLogin(base)
      : await userStore.acChangePasswordUserLogin({ ...base, project_id: nuxtApp.$env.projectID, password: oldPw.value });
  saving.value = false;
  oldPw.value = pw.value = again.value = "";
  if (result.ERROR_CODE == "00") {
    open.value = false;
    nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(() => emit("saved"));
  } else {
    error.value = result.ERROR_CODE + ": " + result.ERROR_DESC;
  }
}
// Passwords are never kept once the dialog is closed
watch(open, (v) => {
  if (!v) oldPw.value = pw.value = again.value = "";
});
</script>

<style scoped>
.pw-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 8px 24px;
}
.pw-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.pw-dialog__body {
  padding: 8px 24px 16px !important;
}
.pw-dialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 24px 20px;
  border-top: 1px solid var(--color-line);
}
.pw-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.pw-person {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface-page);
  margin-bottom: 16px;
}
.pw-person__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.pw-person__name {
  font-weight: 600;
  color: var(--color-text-strong);
}
.pw-person__meta {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.pw-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
}
.pw-error {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  color: rgb(var(--v-theme-error));
  font-size: var(--font-size-small);
}
</style>
