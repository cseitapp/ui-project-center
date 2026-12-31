<template>
  <!-- Moves every user of one role to another role of the same system, one by one -->
  <v-dialog v-model="open" max-width="560" scrollable :fullscreen="phone">
    <v-card rounded="lg" class="mv-dialog">
      <header class="mv-dialog__head">
        <h2 class="mv-dialog__title">{{ source ? $t("moveUsersTitle", { name: roleNameOf(source) }) : "" }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <div class="mv-dialog__pick">
        <v-select
          v-model="targetId"
          :items="targetItems"
          :label="$t('moveUsersTo')"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          color="primary"
          hide-details
        />
        <p class="mv-dialog__hint">{{ $t("moveUsersHint") }}</p>
      </div>
      <v-card-text class="mv-dialog__body">
        <p class="mv-dialog__count">{{ $t("moveUsersList", { n: movers.length }, movers.length) }}</p>
        <ul class="mv-dialog__list">
          <li v-for="u in movers" :key="u.ID" class="mv-dialog__row">
            <span class="mv-dialog__name">{{ personOf(u) }}</span>
            <span class="mv-dialog__user">{{ u.USER_NAME }}</span>
          </li>
        </ul>
      </v-card-text>
      <footer class="mv-dialog__foot">
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :disabled="!targetId || movers.length == 0" @click="onSave">
          {{ $t("moveUsersConfirm", { n: movers.length }, movers.length) }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const props = defineProps<{ roles: RoleModel[]; users: UserRoleModel[] }>();
const emit = defineEmits<{ saved: [] }>();

const nuxtApp: any = useNuxtApp();
const { t, locale } = useI18n();
const { xs: phone } = useDisplay();
const roleStore = useRoleStore();

const open = ref(false);
const source = ref<RoleModel | null>(null);
const targetId = ref<string | null>(null);

const en = computed(() => locale.value == "en");
const roleNameOf = (r: RoleModel) => (en.value ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA);
const personOf = (u: UserRoleModel) => (en.value ? u.FULL_NAME_EN || u.FULL_NAME_LA : u.FULL_NAME_LA) || u.USER_NAME;

const targetItems = computed(() =>
  props.roles
    .filter((r) => String(r.ROLE_ID) != String(source.value?.ROLE_ID))
    .map((r) => ({ value: String(r.ROLE_ID), title: `${roleNameOf(r)} · ${r.ROLE_CODE}` }))
);
const movers = computed(() => props.users.filter((u) => String(u.ROLE_ID) == String(source.value?.ROLE_ID)));

const show = (r: RoleModel) => {
  source.value = r;
  targetId.value = null;
  open.value = true;
};
defineExpose({ show });

// One INSERT_USER_ROLES UPDATE per person; stops at the first refusal and says how far it got
const onSave = async () => {
  const target = props.roles.find((r) => String(r.ROLE_ID) == targetId.value);
  if (!target) return;
  const list = [...movers.value];
  nuxtApp.$openLoading();
  let done = 0;
  let stop = "";
  for (const u of list) {
    const result: ResponseModel = await roleStore.acInsertUserRole({
      id: u.ID,
      user_name: u.USER_NAME,
      role_id: target.ROLE_ID,
      action: ACTION_CODE.UPDATE,
    });
    if (result.ERROR_CODE != "00") {
      stop = t("moveUsersStopped", { done, total: list.length, name: personOf(u), error: result.ERROR_CODE + ": " + result.ERROR_DESC });
      break;
    }
    done++;
  }
  nuxtApp.$closeLoading();
  open.value = false;
  const text = stop || t("moveUsersDone", { n: done, role: roleNameOf(target) }, done);
  nuxtApp.$openAlert(stop ? "E" : "S", text).then(() => emit("saved"));
};
</script>

<style scoped>
.mv-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 8px 24px;
}
.mv-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.mv-dialog__pick {
  padding: 8px 24px 16px;
  border-bottom: 1px solid var(--color-line);
}
.mv-dialog__hint {
  margin-top: 8px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.mv-dialog__body {
  min-height: 160px;
  padding: 12px 24px !important;
}
.mv-dialog__count {
  margin-bottom: 8px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.mv-dialog__list {
  list-style: none;
  border: 1px solid var(--color-line);
  border-radius: 8px;
  overflow: hidden;
}
.mv-dialog__row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2px 12px;
  padding: 8px 12px;
}
.mv-dialog__row + .mv-dialog__row {
  border-top: 1px solid var(--color-line);
}
.mv-dialog__name {
  color: var(--color-text-strong);
}
.mv-dialog__user {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.mv-dialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--color-line);
}

@media (max-width: 599px) {
  .mv-dialog__head {
    padding: 12px 8px 4px 16px;
  }
  .mv-dialog__pick,
  .mv-dialog__body {
    padding-left: 16px !important;
    padding-right: 16px !important;
  }
}
</style>
