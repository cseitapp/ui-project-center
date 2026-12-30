<template>
  <v-dialog>
    <template v-slot:activator="{ props: activatorProps }">
      <v-tooltip :text="$t('changePassword')">
        <template v-slot:activator="{ props }">
          <div v-bind="props">
            <v-btn
              variant="tonal"
              size="small"
              color="info"
              class="ma-1"
              v-bind="activatorProps"
            >
              <Icon name="ri:exchange-line" class="text-info" />
            </v-btn>
          </div>
        </template>
      </v-tooltip>
    </template>

    <template v-slot:default="{ isActive }">
      <base-dialog-card :title="$t('changePassword')" @close="isActive.value = false">
        <v-form ref="myForm" class="text-left">
          <div class="text-center mb-4">
            <p>{{ props.item?.USER_NAME }}</p>
            <p>{{ props.item?.FULL_NAME_LA }}</p>
            <p>
              {{ props.item?.BR_NAME }}, {{ props.item?.SEC_NAME }},
              {{ props.item?.TEAM_NAME }}
            </p>
          </div>

          <p class="mb-1">{{ $t("enterOldPassword") }}</p>
          <v-text-field
            v-model="txtOldPasscode"
            persistent-hint
            rounded="lg"
            color="primary"
            prepend-inner-icon="mdi-lock"
            :type="showPw ? 'text' : 'password'"
            :rules="[
              (v) => $passwordTextFieldRule(v),
              (v) => $countMinRule(v, 6),
            ]"
            variant="outlined"
            density="compact"
          ></v-text-field>

          <p class="mb-1">{{ $t("enterNewPassword") }}</p>
          <v-text-field
            v-model="txtNewPasscode"
            persistent-hint
            rounded="lg"
            color="primary"
            prepend-inner-icon="mdi-lock"
            :type="showPw ? 'text' : 'password'"
            :rules="[
              (v) => $passwordTextFieldRule(v),
              (v) => $countMinRule(v, 6),
            ]"
            variant="outlined"
            density="compact"
          ></v-text-field>

          <p class="mb-1">{{ $t("confirmNewPassword") }}</p>

          <v-text-field
            v-model="txtConfirmPasscode"
            persistent-hint
            rounded="lg"
            color="primary"
            prepend-inner-icon="mdi-lock"
            :type="showPw ? 'text' : 'password'"
            :rules="[
              (v) => $passwordTextFieldRule(v),
              (v) => $countMinRule(v, 6),
            ]"
            variant="outlined"
            density="compact"
          ></v-text-field>
          <v-checkbox
            v-model="showPw"
            color="primary"
            :label="$t('showPassword')"
            hide-details
          ></v-checkbox>
        </v-form>
        <template #actions>
          <v-btn
            variant="flat"
            color="primary"
            class="w-100"
            @click="
              async () => {
                await onChangePasscode(isActive);
              }
            "
            >{{ $t("changePassword") }}</v-btn
          >
        </template>
      </base-dialog-card>
    </template>
  </v-dialog>
</template>

<script setup lang="ts">
const emit = defineEmits(["onSuccess", "onClose"]);
const props = defineProps({
  item: Object as PropType<UserLoginModel>,
});

const userStore = useUserStore();
const loginStore = useLoginStore();

const nuxtApp: any = useNuxtApp();
//paramitter
const myForm = ref();
const txtOldPasscode = ref();
const txtNewPasscode = ref();
const txtConfirmPasscode = ref();
const showPw = ref(false);

const onChangePasscode = async (isActive: any) => {
  const { valid } = await myForm.value.validate();
  if (valid) {
    if (
      txtNewPasscode.value.length < 6 ||
      txtConfirmPasscode.value.length < 6
    ) {
      nuxtApp.$openAlert("W", nuxtApp.$t("passwordTooShort"));
      return;
    }
    if (txtNewPasscode.value != txtConfirmPasscode.value) {
      nuxtApp.$openAlert("W", nuxtApp.$t("passwordMismatch"));
      return;
    }

    nuxtApp
      .$openAlert("Q", nuxtApp.$t("confirmReset"))
      .then(async (r: any) => {
        var body = {
          project_id: nuxtApp.$env.projectID,
          user_name: props.item?.USER_NAME,
          password: txtOldPasscode.value,
          new_password: txtNewPasscode.value,
          confirm_password: txtConfirmPasscode.value,
          action_by: loginStore.loginUser?.USER_NAME,
        };
        nuxtApp.$openLoading();
        await userStore
          .acChangePasswordUserLogin(body)
          .then(async (result: ResponseModel) => {
            nuxtApp.$closeLoading();
            txtOldPasscode.value = "";
            txtNewPasscode.value = "";
            txtConfirmPasscode.value = "";
            if (result.ERROR_CODE == "00") {
              nuxtApp.$openAlert(
                "S",
                result.ERROR_CODE + ": " + result.ERROR_DESC
              );
              isActive.value = false;
              emit("onSuccess");
            } else {
              nuxtApp.$openAlert(
                "E",
                result.ERROR_CODE + ": " + result.ERROR_DESC
              );
            }
          });
      })
      .catch((c: any) => {});
  }
};
</script>
