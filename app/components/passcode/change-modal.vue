<template>
  <v-dialog>
    <template v-slot:activator="{ props: activatorProps }">
      <v-tooltip text="ປ່ຽນ Passcode">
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
      <base-dialog-card title="ປ່ຽນ Passcode" @close="isActive.value = false">
        <v-form ref="myForm" class="text-left">
          <div class="text-center mb-4">
            <p>{{ props.item?.USER_NAME }}</p>
            <p>{{ props.item?.FULL_NAME_LA }}</p>
            <p>
              {{ props.item?.BR_NAME }}, {{ props.item?.SEC_NAME }},
              {{ props.item?.TEAM_NAME }}
            </p>
          </div>
          <p>ປ້ອນ Passcode ເກົ່າ</p>
          <v-otp-input
            length="6"
            v-model="txtOldPasscode"
            class="text-primary"
            :type="showPw ? 'number' : 'number'"
          ></v-otp-input>
          <p>ປ້ອນ Passcode ໃໝ່</p>
          <v-otp-input
            length="6"
            v-model="txtNewPasscode"
            class="text-primary"
            :type="showPw ? 'number' : 'number'"
          ></v-otp-input>
          <p>ປ້ອນ Passcode ໃໝ່ອີກຄັ້ງ</p>
          <v-otp-input
            length="6"
            v-model="txtConfirmPasscode"
            class="text-primary"
            :type="showPw ? 'number' : 'number'"
          ></v-otp-input>
          <!-- <v-checkbox
            v-model="showPw"
            color="primary"
            label="ສະແດງ Passcode"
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
            >ປ່ຽນ Passcode</v-btn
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
const nuxtApp = useNuxtApp();
//paramitter
const myForm = ref();
const txtOldPasscode = ref();
const txtNewPasscode = ref();
const txtConfirmPasscode = ref();
const showPw = ref(false);


const onChangePasscode = async (isActive:any) => {
  if (
    !txtOldPasscode.value ||
    !txtNewPasscode.value ||
    !txtConfirmPasscode.value ||
    txtOldPasscode.value.length < 6 ||
    txtNewPasscode.value.length < 6 ||
    txtConfirmPasscode.value.length < 6
  ) {
    nuxtApp.$openAlert("W", "ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ");
    return;
  }
  if (txtNewPasscode.value != txtConfirmPasscode.value) {
    nuxtApp.$openAlert("W", "Passcode ໃໝ່ບໍ່ຕົງກັນ");
    return;
  }
  nuxtApp
    .$openAlert("Q", "ທ່ານຕ້ອງການປ່ຽນ passcode ແທ້ບໍ?")
    .then(async (r: any) => {
      var body = {
        user_name: props.item?.USER_NAME,
        purepose: props.item?.PUREPOSE,
        old_passcode: txtOldPasscode.value,
        new_passcode: txtNewPasscode.value,
        confirm_passcode: txtConfirmPasscode.value,
        action_by: loginStore.loginUser?.USER_NAME,
      };
      nuxtApp.$openLoading();
      await passcodeStore
        .acChangePasscode(body)
        .then(async (result: ResponseModel) => {
          nuxtApp.$closeLoading();
          txtOldPasscode.value = "";
          txtNewPasscode.value = "";
          txtConfirmPasscode.value = "";
          if (result.ERROR_CODE == "00") {
            nuxtApp.$openAlert(
              "S",
              result.ERROR_CODE + ": " + result.ERROR_DESC
            ).then(r=>{
              isActive.value=false
            })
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
