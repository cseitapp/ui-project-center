<template>
  <!-- Add or edit a system group. Opened from the groups page. -->
  <v-dialog v-model="open" max-width="480" :fullscreen="phone">
    <v-card rounded="lg" class="grp-dialog">
      <header class="grp-dialog__head">
        <h2 class="grp-dialog__title">{{ editing ? $t("editGroup") : $t("addGroup") }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>

      <v-card-text class="grp-dialog__body">
        <v-form ref="form" @submit.prevent="onSave">
          <p v-if="editing" class="grp-dialog__id">
            {{ $t("id") }} <span class="grp-code">{{ groupId }}</span>
          </p>
          <v-text-field
            v-model="name"
            :label="$t('groupName')"
            :rules="[(v: string) => !!(v ?? '').trim() || $t('groupNameRequired')]"
            :counter="100"
            maxlength="100"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            color="primary"
            autofocus
            class="mb-2"
          />
          <v-number-input
            v-model="order"
            :label="$t('order')"
            :min="1"
            :rules="[(v: number) => (v != null && v >= 1) || $t('orderRequired')]"
            control-variant="split"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            color="primary"
            class="mb-2"
          />
          <v-switch v-model="active" color="primary" density="compact" hide-details inset>
            <template #label>
              <span class="grp-switch">
                <span>{{ $t("groupActive") }}</span>
                <span class="grp-switch__hint">{{ active ? $t("groupActiveHint") : $t("groupOffHint") }}</span>
              </span>
            </template>
          </v-switch>
          <p v-if="error" class="grp-error" role="alert">
            <Icon name="material-symbols:error-outline-rounded" size="1rem" />
            {{ error }}
          </p>
          <button type="submit" hidden />
        </v-form>
      </v-card-text>

      <footer class="grp-dialog__foot">
        <v-btn variant="outlined" rounded="lg" class="text-none grp-neutral" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :loading="saving" @click="onSave">
          {{ $t("Save") }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";

const emit = defineEmits<{ saved: [] }>();

const { xs: phone } = useDisplay();
const nuxtApp: any = useNuxtApp();
const projectStore = useProjectStore();
const loginStore = useLoginStore();

const open = ref(false);
const form = ref();
const groupId = ref<string>("");
const name = ref("");
const order = ref<number>(1);
const active = ref(true);
const error = ref("");
const saving = ref(false);
const editing = computed(() => !!groupId.value);

function show(group: ProjectGroupModel | null, nextOrder = 1) {
  groupId.value = group ? String(group.GROUP_ID) : "";
  name.value = group?.GROUP_NAME ?? "";
  order.value = group?.GROUP_ORDER || nextOrder;
  active.value = group ? group.GROUP_STATUS == "A" : true;
  error.value = "";
  open.value = true;
  nextTick(() => form.value?.resetValidation());
}
defineExpose({
  openAdd: (nextOrder: number) => show(null, nextOrder),
  openEdit: (group: ProjectGroupModel) => show(group),
});

async function onSave() {
  if (saving.value) return;
  const { valid } = await form.value.validate();
  if (!valid) return;
  saving.value = true;
  const result: ResponseModel = await projectStore.acInsertProjectGroup({
    group_id: groupId.value,
    group_name: name.value.trim(),
    order: order.value,
    status: active.value ? "A" : "U",
    user: loginStore.loginUser?.USER_NAME,
    action: editing.value ? ACTION_CODE.UPDATE : ACTION_CODE.INSERT,
  });
  saving.value = false;
  if (result.ERROR_CODE == "00") {
    open.value = false;
    nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(() => emit("saved"));
  } else {
    error.value = result.ERROR_CODE + ": " + result.ERROR_DESC;
  }
}
</script>

<style scoped>
.grp-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 8px 24px;
}
.grp-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.grp-dialog__body {
  padding: 8px 24px 16px !important;
}
.grp-dialog__id {
  margin-bottom: 12px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.grp-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-strong);
}
.grp-switch {
  display: flex;
  flex-direction: column;
  margin-left: 8px;
}
.grp-switch__hint {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.grp-error {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  color: rgb(var(--v-theme-error));
  font-size: var(--font-size-small);
}
.grp-dialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 24px 20px;
  border-top: 1px solid var(--color-line);
}
.grp-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
</style>
