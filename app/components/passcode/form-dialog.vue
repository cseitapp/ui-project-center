<template>
  <!-- Add a passcode, reset one, or change one with the old passcode. Opened from the passcode page,
       and from the branch page for one person and type of one system (project_id is sent). -->
  <v-dialog v-model="open" max-width="520" :fullscreen="phone" scrollable>
    <v-card rounded="lg" class="pc-dialog">
      <header class="pc-dialog__head">
        <h2 class="pc-dialog__title">{{ title }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>

      <v-card-text class="pc-dialog__body">
        <v-form ref="form" @submit.prevent="onSubmit">
          <!-- Who it is for: picked when adding, shown otherwise -->
          <template v-if="mode == 'add' && !fixed">
            <v-autocomplete
              v-model="userName"
              :items="employeeItems"
              :label="$t('employee')"
              :rules="[(v: any) => !!v || $t('choosePerson')]"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              color="primary"
              :custom-filter="matchEmployee"
              class="mb-2"
            >
              <template #item="{ props: itemProps, item }: any">
                <v-list-item v-bind="itemProps" :title="item.raw.name">
                  <template #prepend><base-avatar :picture="item.raw.picture" size="28" class="mr-3" /></template>
                  <template #subtitle><span class="pc-code">{{ item.raw.value }}</span></template>
                </v-list-item>
              </template>
            </v-autocomplete>
            <v-select
              v-model="type"
              :items="typeItems"
              :label="$t('passcodeType')"
              :rules="[(v: any) => !!v || $t('chooseType')]"
              :error-messages="duplicate ? [$t('passcodeExists')] : []"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              color="primary"
              class="mb-2"
            />
          </template>
          <div v-else-if="item" class="pc-person">
            <base-avatar :picture="item.PICTURE" size="40" />
            <div class="pc-person__text">
              <span class="pc-person__name">{{ personName }}</span>
              <span class="pc-person__meta">
                <span class="pc-code">{{ item.USER_NAME }}</span>
                <span class="pc-type">{{ item.PUREPOSE }}</span>
              </span>
              <span v-if="place" class="pc-person__meta">{{ place }}</span>
            </div>
          </div>

          <div class="pc-pins">
            <div v-if="mode == 'change'" class="pc-pin">
              <label class="pc-pin__label" :for="ids.old">{{ $t("enterOldPasscode") }}</label>
              <v-otp-input :id="ids.old" v-model="oldPin" length="6" :type="pinType" class="pc-pin__input" @update:model-value="error = ''" />
            </div>
            <div class="pc-pin">
              <label class="pc-pin__label" :for="ids.pin">{{ $t("enterNewPasscode") }}</label>
              <v-otp-input :id="ids.pin" v-model="pin" length="6" :type="pinType" class="pc-pin__input" @update:model-value="error = ''" />
            </div>
            <div class="pc-pin">
              <label class="pc-pin__label" :for="ids.again">{{ $t("confirmNewPasscode") }}</label>
              <v-otp-input :id="ids.again" v-model="again" length="6" :type="pinType" class="pc-pin__input" @update:model-value="error = ''" />
            </div>
            <v-checkbox v-model="show" :label="$t('showPasscode')" color="primary" density="compact" hide-details />
            <p v-if="error" class="pc-error" role="alert">
              <Icon name="material-symbols:error-outline-rounded" size="1rem" />
              {{ error }}
            </p>
          </div>
          <button type="submit" hidden />
        </v-form>
      </v-card-text>

      <footer class="pc-dialog__foot">
        <v-btn variant="outlined" rounded="lg" class="text-none pc-neutral" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :loading="saving" @click="onSubmit">
          {{ submitLabel }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

type Mode = "add" | "reset" | "change";
const props = withDefaults(defineProps<{ existing?: PasscodeInfoModel[] }>(), { existing: () => [] });
const emit = defineEmits<{ saved: [] }>();

const { t, locale } = useI18n();
const { xs: phone } = useDisplay();
const nuxtApp: any = useNuxtApp();
const passcodeStore = usePasscodeStore();
const employeeStore = useEmployeeStore();
const loginStore = useLoginStore();

const open = ref(false);
const mode = ref<Mode>("add");
const item = ref<PasscodeInfoModel | null>(null);
const form = ref();
const userName = ref<string | null>(null);
const type = ref<string | null>(null);
const oldPin = ref("");
const pin = ref("");
const again = ref("");
const show = ref(false);
const error = ref("");
const saving = ref(false);
// From the branch page: the person and type are given, and the system goes along for the check
const fixed = ref(false);
const projectId = ref("");
const uid = useId();
const ids = { old: `${uid}-old`, pin: `${uid}-pin`, again: `${uid}-again` };

const en = computed(() => locale.value == "en");
const pinType = computed(() => (show.value ? "number" : "password"));
const title = computed(() =>
  mode.value == "add" ? t("addPasscode") : mode.value == "reset" ? t("resetPasscode") : t("changePasscode")
);
const submitLabel = computed(() =>
  mode.value == "add" ? t("addPasscode") : mode.value == "reset" ? t("resetPasscode") : t("changePasscode")
);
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

const employeeItems = computed(() =>
  employeeStore.getEmployeeList.map((e) => ({
    value: e.USER_NAME,
    title: `${(en.value && e.FULL_NAME_EN) || e.FULL_NAME_LA} · ${e.USER_NAME}`,
    name: (en.value && e.FULL_NAME_EN) || e.FULL_NAME_LA,
    picture: e.PICTURE,
    search: [e.USER_NAME, e.FULL_NAME_LA, e.FULL_NAME_EN].join(" ").toLowerCase(),
  }))
);
const matchEmployee = (_value: string, query: string, row: any) =>
  !query || row?.raw?.search?.includes(String(query).trim().toLowerCase());
const typeItems = computed(() =>
  passcodeStore.getPasscodeTypeList.map((p) => ({
    value: p.TYPE_CODE,
    title: p.TYPE_NAME && p.TYPE_NAME != p.TYPE_CODE ? `${p.TYPE_CODE} · ${p.TYPE_NAME}` : p.TYPE_CODE,
  }))
);
// That person already has a passcode of this type
const duplicate = computed(
  () =>
    mode.value == "add" &&
    !!userName.value &&
    !!type.value &&
    props.existing.some(
      (p) => String(p.USER_NAME).toUpperCase() == String(userName.value).toUpperCase() && p.PUREPOSE == type.value
    )
);

function show_(m: Mode, row: PasscodeInfoModel | null = null, system = "") {
  mode.value = m;
  item.value = row;
  fixed.value = !!system;
  projectId.value = system;
  userName.value = system ? (row?.USER_NAME ?? null) : null;
  type.value = system ? (row?.PUREPOSE ?? null) : null;
  oldPin.value = pin.value = again.value = "";
  show.value = false;
  error.value = "";
  open.value = true;
  nextTick(() => form.value?.resetValidation());
}
defineExpose({
  openAdd: () => show_("add"),
  openReset: (row: PasscodeInfoModel) => show_("reset", row),
  openChange: (row: PasscodeInfoModel) => show_("change", row),
  // Branch page: row has USER_NAME, PUREPOSE and the name, picture and branch to show
  openAddFor: (row: PasscodeInfoModel, system: string) => show_("add", row, system),
  openResetFor: (row: PasscodeInfoModel, system: string) => show_("reset", row, system),
});

const sixDigits = (v: string) => /^\d{6}$/.test(v ?? "");

async function onSubmit() {
  if (saving.value) return;
  const { valid } = await form.value.validate();
  if (!valid || duplicate.value) return;
  if ((mode.value == "change" && !sixDigits(oldPin.value)) || !sixDigits(pin.value) || !sixDigits(again.value)) {
    error.value = t("passcodeSixDigits");
    return;
  }
  if (pin.value != again.value) {
    error.value = t("passcodeMismatch");
    return;
  }
  if (mode.value == "change" && oldPin.value == pin.value) {
    error.value = t("passcodeSameAsOld");
    return;
  }

  const by = loginStore.loginUser?.USER_NAME;
  const system = projectId.value ? { project_id: projectId.value } : {};
  saving.value = true;
  const result: ResponseModel =
    mode.value == "add"
      ? await passcodeStore.acCreatePasscode({
          ...system,
          user_name: userName.value,
          purepose: type.value,
          passcode: pin.value,
          created_by: by,
          status: "A",
          action: ACTION_CODE.INSERT,
        })
      : mode.value == "reset"
        ? await passcodeStore.acResetPasscode({
            ...system,
            user_name: item.value?.USER_NAME,
            purepose: item.value?.PUREPOSE,
            new_passcode: pin.value,
            confirm_passcode: again.value,
            action_by: by,
          })
        : await passcodeStore.acChangePasscode({
            user_name: item.value?.USER_NAME,
            purepose: item.value?.PUREPOSE,
            old_passcode: oldPin.value,
            new_passcode: pin.value,
            confirm_passcode: again.value,
            action_by: by,
          });
  saving.value = false;
  oldPin.value = pin.value = again.value = "";

  if (result.ERROR_CODE == "00") {
    open.value = false;
    nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(() => emit("saved"));
  } else {
    error.value = result.ERROR_CODE + ": " + result.ERROR_DESC;
  }
}
// Passcodes are never kept once the dialog is closed
watch(open, (v) => {
  if (!v) oldPin.value = pin.value = again.value = "";
});
</script>

<style scoped>
.pc-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 8px 24px;
}
.pc-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.pc-dialog__body {
  padding: 8px 24px 16px !important;
}
.pc-dialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 24px 20px;
  border-top: 1px solid var(--color-line);
}
.pc-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}

.pc-person {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface-page);
  margin-bottom: 16px;
}
.pc-person__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.pc-person__name {
  font-weight: 600;
  color: var(--color-text-strong);
}
.pc-person__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.pc-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.pc-type {
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface);
}

.pc-pins {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.pc-pin__label {
  display: block;
  font-size: var(--font-size-small);
  font-weight: 600;
  color: var(--color-text-strong);
}
.pc-pin__input {
  max-width: 360px;
  margin: 0;
  padding: 4px 0;
}
.pc-pin__input :deep(.v-otp-input__content) {
  justify-content: flex-start;
  padding-left: 0;
  padding-right: 0;
}
.pc-error {
  display: flex;
  align-items: center;
  gap: 6px;
  color: rgb(var(--v-theme-error));
  font-size: var(--font-size-small);
}
</style>
