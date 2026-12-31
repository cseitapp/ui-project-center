<template>
  <!-- Gives the selected users one role; people who already have it are skipped -->
  <v-dialog v-model="open" max-width="480" :fullscreen="phone">
    <v-card rounded="lg" class="br-dialog">
      <header class="br-dialog__head">
        <h2 class="br-dialog__title">{{ $t("bulkChangeRoleTitle", { n: people.length }, people.length) }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <div class="br-dialog__body">
        <v-select
          v-model="roleId"
          :items="roleItems"
          :label="$t('bulkNewRole')"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          color="primary"
          hide-details
        />
        <p class="br-dialog__hint">{{ $t("bulkSameRoleSkip") }}</p>
      </div>
      <footer class="br-dialog__foot">
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :disabled="!roleId || movers.length == 0" @click="onSave">
          {{ $t("bulkChangeRoleConfirm", { n: movers.length }, movers.length) }}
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
const roleStore = useRoleStore();

const open = ref(false);
const people = ref<UserRoleModel[]>([]);
const roleId = ref<string | null>(null);

const en = computed(() => locale.value == "en");
const personOf = (u: UserRoleModel) => (en.value ? u.FULL_NAME_EN || u.FULL_NAME_LA : u.FULL_NAME_LA) || u.USER_NAME;
const roleItems = computed(() =>
  roleStore.getRoleList.map((r) => ({
    value: String(r.ROLE_ID),
    title: `${en.value ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA} · ${r.ROLE_CODE}`,
  }))
);
const movers = computed(() => people.value.filter((u) => String(u.ROLE_ID) != roleId.value));

const show = (list: UserRoleModel[]) => {
  people.value = [...list];
  roleId.value = null;
  open.value = true;
};
defineExpose({ show });

// One INSERT_USER_ROLES UPDATE per person; stops at the first refusal
const onSave = async () => {
  const list = [...movers.value];
  if (list.length == 0) return nuxtApp.$openAlert("W", t("bulkNothingToChange"));
  nuxtApp.$openLoading();
  let done = 0;
  let stop = "";
  for (const u of list) {
    const result: ResponseModel = await roleStore.acInsertUserRole({
      id: u.ID,
      user_name: u.USER_NAME,
      role_id: roleId.value,
      action: ACTION_CODE.UPDATE,
    });
    if (result.ERROR_CODE != "00") {
      stop = t("bulkStopped", { done, total: list.length, name: personOf(u), error: result.ERROR_CODE + ": " + result.ERROR_DESC });
      break;
    }
    done++;
  }
  nuxtApp.$closeLoading();
  open.value = false;
  nuxtApp.$openAlert(stop ? "E" : "S", stop || t("bulkDone", { n: done }, done)).then(() => emit("saved"));
};
</script>

<style scoped>
.br-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 8px 24px;
}
.br-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.br-dialog__body {
  padding: 8px 24px 20px;
}
.br-dialog__hint {
  margin-top: 8px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.br-dialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--color-line);
}
@media (max-width: 599px) {
  .br-dialog__head {
    padding: 12px 8px 4px 16px;
  }
  .br-dialog__body {
    padding-left: 16px;
    padding-right: 16px;
  }
}
</style>
