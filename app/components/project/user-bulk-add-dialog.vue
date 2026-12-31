<template>
  <!-- Adds many employees to a system with one role: paste IDs, check them, then add the new ones -->
  <v-dialog v-model="open" max-width="620" scrollable :fullscreen="phone">
    <v-card rounded="lg" class="ba-dialog">
      <header class="ba-dialog__head">
        <h2 class="ba-dialog__title">{{ $t("addManyUsers") }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <div class="ba-dialog__pick">
        <v-textarea
          v-model="txtIds"
          :label="$t('bulkAddIds')"
          :hint="$t('bulkAddIdsHint')"
          persistent-hint
          placeholder="CSE0001, CSE0002&#10;CSE0003"
          rows="3"
          auto-grow
          max-rows="6"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          color="primary"
          @update:model-value="checked = false"
        />
        <v-btn
          variant="outlined"
          rounded="lg"
          class="text-none ba-dialog__neutral mt-3"
          :disabled="ids.length == 0"
          @click="onCheck"
        >
          <Icon name="material-symbols:fact-check-outline-rounded" size="1.2rem" class="mr-1" />
          {{ $t("bulkAddCheck") }}
          <span v-if="ids.length" class="ba-dialog__n">{{ ids.length }}</span>
        </v-btn>
      </div>

      <v-card-text v-if="checked" class="ba-dialog__body">
        <section v-if="toAdd.length" class="ba-group">
          <h3 class="ba-group__title">{{ $t("bulkAddWillAdd", { n: toAdd.length }) }}</h3>
          <ul class="ba-list">
            <li v-for="e in toAdd" :key="e.USER_NAME" class="ba-row">
              <span class="ba-row__name">{{ personOf(e) }}</span>
              <span class="ba-row__meta">{{ placeOf(e) }}</span>
              <span class="ba-row__code">{{ e.USER_NAME }}</span>
            </li>
          </ul>
        </section>
        <p v-else class="ba-dialog__empty">{{ $t("bulkAddNothing") }}</p>

        <section v-if="existing.length" class="ba-group">
          <h3 class="ba-group__title ba-group__title--muted">{{ $t("bulkAddExisting", { n: existing.length }) }}</h3>
          <ul class="ba-list">
            <li v-for="u in existing" :key="u.USER_NAME" class="ba-row">
              <span class="ba-row__name">{{ personOf(u) }}</span>
              <span class="ba-row__meta">{{ roleOf(u) }}</span>
              <span class="ba-row__code">{{ u.USER_NAME }}</span>
            </li>
          </ul>
        </section>

        <section v-if="notFound.length" class="ba-group">
          <h3 class="ba-group__title ba-group__title--error">{{ $t("bulkAddNotFound", { n: notFound.length }) }}</h3>
          <p class="ba-missing">
            <span v-for="id in notFound" :key="id" class="ba-missing__id">{{ id }}</span>
          </p>
        </section>
      </v-card-text>

      <footer class="ba-dialog__foot">
        <v-select
          v-if="checked && toAdd.length"
          v-model="roleId"
          class="ba-dialog__role"
          :items="roleItems"
          :label="$t('bulkAddRole')"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
        />
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn
          color="primary"
          variant="flat"
          rounded="lg"
          class="text-none"
          :disabled="!checked || toAdd.length == 0 || !roleId"
          @click="onSave"
        >
          {{ $t("bulkAddConfirm", { n: toAdd.length }, toAdd.length) }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const MAX_IDS = 200;

const props = defineProps<{ users: UserRoleModel[] }>();
const emit = defineEmits<{ saved: [] }>();

const nuxtApp: any = useNuxtApp();
const { t, locale } = useI18n();
const { xs: phone } = useDisplay();
const roleStore = useRoleStore();
const employeeStore = useEmployeeStore();

const open = ref(false);
const txtIds = ref("");
const checked = ref(false);
const found = ref<EmployeeModel[]>([]);
const roleId = ref<string | null>(null);

const en = computed(() => locale.value == "en");
const personOf = (p: { FULL_NAME_LA?: string; FULL_NAME_EN?: string; USER_NAME: string }) =>
  (en.value ? p.FULL_NAME_EN || p.FULL_NAME_LA : p.FULL_NAME_LA) || p.USER_NAME;
const placeOf = (e: EmployeeModel) =>
  [en.value ? e.POS_NAME_EN || e.POS_NAME : e.POS_NAME, en.value ? e.SEC_NAME_EN || e.SEC_NAME : e.SEC_NAME]
    .filter(Boolean)
    .join(" · ");
const roleOf = (u: UserRoleModel) => (en.value ? u.ROLE_NAME_EN || u.ROLE_NAME_LA : u.ROLE_NAME_LA);
const roleItems = computed(() =>
  roleStore.getRoleList.map((r) => ({
    value: String(r.ROLE_ID),
    title: `${en.value ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA} · ${r.ROLE_CODE}`,
  }))
);

const ids = computed(() => parseUserIds(txtIds.value));
const inSystem = computed(() => new Map(props.users.map((u) => [String(u.USER_NAME).toUpperCase(), u])));
const existing = computed(() => ids.value.map((id) => inSystem.value.get(id)).filter((u): u is UserRoleModel => !!u));
const toAdd = computed(() => found.value.filter((e) => !inSystem.value.has(String(e.USER_NAME).toUpperCase())));
const notFound = computed(() => {
  const have = new Set(found.value.map((e) => String(e.USER_NAME).toUpperCase()));
  return ids.value.filter((id) => !have.has(id) && !inSystem.value.has(id));
});

const show = () => {
  txtIds.value = "";
  checked.value = false;
  found.value = [];
  const d = roleStore.getRoleList.find((r) => r.IS_DEFAULT == 1);
  roleId.value = d ? String(d.ROLE_ID) : null;
  open.value = true;
};
defineExpose({ show });

// Asks GET_EMPLOYEE_INFO about the IDs not in the system yet, all in one call
const onCheck = async () => {
  if (ids.value.length > MAX_IDS) return nuxtApp.$openAlert("W", t("bulkAddTooMany", { n: MAX_IDS }));
  const ask = ids.value.filter((id) => !inSystem.value.has(id));
  found.value = [];
  if (ask.length) {
    nuxtApp.$openLoading();
    await employeeStore.acGetEmployeeList({ user: ask.join(",") });
    nuxtApp.$closeLoading();
    const want = new Set(ask);
    found.value = employeeStore.getEmployeeList.filter((e) => want.has(String(e.USER_NAME).toUpperCase()));
  }
  checked.value = true;
};

// One INSERT_USER_ROLES per person; stops at the first refusal and says how far it got
const onSave = async () => {
  const role = roleStore.getRoleList.find((r) => String(r.ROLE_ID) == roleId.value);
  if (!role) return;
  const list = [...toAdd.value];
  nuxtApp.$openLoading();
  let done = 0;
  let stop = "";
  for (const e of list) {
    const result: ResponseModel = await roleStore.acInsertUserRole({
      user_name: e.USER_NAME,
      role_id: role.ROLE_ID,
      action: ACTION_CODE.INSERT,
    });
    if (result.ERROR_CODE != "00") {
      stop = t("bulkStopped", { done, total: list.length, name: personOf(e), error: result.ERROR_CODE + ": " + result.ERROR_DESC });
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
.ba-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 8px 24px;
}
.ba-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.ba-dialog__pick {
  padding: 8px 24px 16px;
  border-bottom: 1px solid var(--color-line);
}
.ba-dialog__neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.ba-dialog__n {
  margin-left: 8px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  font-size: var(--font-size-small);
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
}
.ba-dialog__body {
  padding: 12px 24px !important;
}
.ba-dialog__empty {
  padding: 16px 0;
  color: var(--color-text-subtle);
}
.ba-group + .ba-group,
.ba-dialog__empty + .ba-group {
  margin-top: 16px;
}
.ba-group__title {
  margin-bottom: 8px;
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.ba-group__title--muted {
  color: var(--color-text-subtle);
}
.ba-group__title--error {
  color: rgb(var(--v-theme-error));
}
.ba-list {
  list-style: none;
  border: 1px solid var(--color-line);
  border-radius: 8px;
  overflow: hidden;
}
.ba-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0 12px;
  padding: 8px 12px;
}
.ba-row + .ba-row {
  border-top: 1px solid var(--color-line);
}
.ba-row__name {
  color: var(--color-text-strong);
}
.ba-row__meta {
  grid-row: 2;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.ba-row__code {
  grid-column: 2;
  grid-row: 1 / span 2;
  align-self: center;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.ba-missing {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.ba-missing__id {
  padding: 1px 8px;
  border: 1px solid rgb(var(--v-theme-error), 0.4);
  border-radius: 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: rgb(var(--v-theme-error));
}
.ba-dialog__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--color-line);
}
.ba-dialog__role {
  flex: 1 1 220px;
  margin-right: auto;
}

@media (max-width: 599px) {
  .ba-dialog__head {
    padding: 12px 8px 4px 16px;
  }
  .ba-dialog__pick,
  .ba-dialog__body {
    padding-left: 16px !important;
    padding-right: 16px !important;
  }
  .ba-dialog__role {
    flex-basis: 100%;
  }
}
</style>
