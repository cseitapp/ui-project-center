<template>
  <v-dialog>
    <template v-slot:activator="{ props: activatorProps }">
      <v-tooltip text="Reset Passcode">
        <template v-slot:activator="{ props }">
          <div v-bind="props">
            <v-btn
              variant="tonal"
              size="small"
              color="warning"
              class="ma-1"
              v-bind="activatorProps"
            >
              <Icon name="carbon:reset" class="text-warning" />
            </v-btn>
          </div>
        </template>
      </v-tooltip>
    </template>

    <template v-slot:default="{ isActive }">
      <base-dialog-card title="Reset Passcode" @close="isActive.value = false">
        <v-form ref="myForm" class="text-left">
          <div class="text-center mb-4">
            <p>{{ props.item?.USER_NAME }}</p>
            <p>{{ props.item?.FULL_NAME_LA }}</p>
            <p>
              {{ props.item?.BR_NAME }}, {{ props.item?.SEC_NAME }},
              {{ props.item?.TEAM_NAME }}
            </p>
          </div>

          <p>{{ $t("enterNewPasscode") }}</p>
          <v-otp-input
            length="6"
            v-model="txtNewPasscode"
            class="text-primary"
            :type="showPw ? 'number' : 'number'"
          ></v-otp-input>
          <p>{{ $t("confirmNewPasscode") }}</p>
          <v-otp-input
            length="6"
            v-model="txtConfirmPasscode"
            class="text-primary"
            :type="showPw ? 'number' : 'number'"
          ></v-otp-input>
          <!-- <v-checkbox
            v-model="showPw"
            color="primary"
            :label="$t('showPasscode')"
          ></v-checkbox> -->
        </v-form>
        <template #actions>
          <v-btn
            variant="flat"
            color="primary"
            class="w-100"
            @click="
              () => {
                onChangePasscode(isActive);
              }
            "
            >Reset Passcode</v-btn
          >
        </template>
      </base-dialog-card>
    </template>
  </v-dialog>
</template>

<script setup lang="ts">
const emit = defineEmits(["onClose"]);
const props = defineProps({
  item: Object as PropType<PasscodeInfoModel>,
});
const passcodeStore = usePasscodeStore();
const loginStore = useLoginStore();
const nuxtApp: any = useNuxtApp();
//paramitter
const txtNewPasscode = ref();
const txtConfirmPasscode = ref();
const showPw = ref(false);

const onChangePasscode = async (isActive: any) => {
  if (
    !txtNewPasscode.value ||
    !txtConfirmPasscode.value ||
    txtNewPasscode.value.length < 6 ||
    txtConfirmPasscode.value.length < 6
  ) {
    nuxtApp.$openAlert("W", nuxtApp.$t("pleaseFillAll"));
    return;
  }
  if (txtNewPasscode.value != txtConfirmPasscode.value) {
    nuxtApp.$openAlert("W", nuxtApp.$t("passcodeMismatch"));
    return;
  }

  nuxtApp
    .$openAlert("Q", nuxtApp.$t("confirmResetPasscode"))
    .then(async (r: any) => {
      var body = {
        user_name: props.item?.USER_NAME,
        purepose: props.item?.PUREPOSE,
        new_passcode: txtNewPasscode.value,
        confirm_passcode: txtConfirmPasscode.value,
        action_by: loginStore.loginUser?.USER_NAME,
      };
      nuxtApp.$openLoading();
      await passcodeStore
        .acResetPasscode(body)
        .then(async (result: ResponseModel) => {
          nuxtApp.$closeLoading();
          txtNewPasscode.value = "";
          txtConfirmPasscode.value = "";
          if (result.ERROR_CODE == "00") {
            nuxtApp
              .$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC)
              .then((rr: any) => {
                isActive.value = false;
              });
          } else {
            nuxtApp.$openAlert(
              "E",
              result.ERROR_CODE + ": " + result.ERROR_DESC
            );
          }
        });
    })
    .catch((c: any) => {});
};
</script>
