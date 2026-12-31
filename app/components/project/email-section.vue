<template>
  <!-- Email of a system: only people with a row turned on (A) get email. Each switch saves at once
       (SET_USER_EMAIL) and is logged. Admin and dev only. -->
  <project-detail-section :title="$t('emailNotifications')" :hint="$t('emailNotificationsHint')">
    <template #action>
      <v-progress-circular v-if="loading" indeterminate size="18" width="2" color="primary" class="mr-2" />
      <div class="es-actions">
        <v-btn variant="outlined" rounded="lg" class="text-none es-neutral" :disabled="loading" @click="addDialog.show()">
          <Icon name="material-symbols:person-add-outline-rounded" size="1.1rem" class="mr-1" />
          {{ $t("addRecipients") }}
        </v-btn>
        <v-menu location="bottom end">
          <template #activator="{ props: menu }">
            <v-btn v-bind="menu" icon="" variant="text" size="small" :aria-label="$t('moreActions')" :disabled="loading">
              <Icon name="material-symbols:more-vert" size="1.25rem" />
            </v-btn>
          </template>
          <v-list density="compact" rounded="lg" min-width="200">
            <v-list-item @click="testDialog.show()">
              <template #prepend><Icon name="material-symbols:send-outline-rounded" size="1.1rem" class="mr-3" /></template>
              <v-list-item-title>{{ $t("sendTestEmail") }}</v-list-item-title>
            </v-list-item>
            <v-list-item :disabled="rows.length == 0" @click="onExport">
              <template #prepend><Icon name="material-symbols:download-rounded" size="1.1rem" class="mr-3" /></template>
              <v-list-item-title>{{ $t("exportCsv") }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </div>
    </template>

    <div class="es-tiles">
      <div class="es-tile">
        <span class="es-tile__n">{{ loading ? "—" : counts.on }}</span>
        <span class="es-tile__label">{{ $t("emailReceiving") }}</span>
      </div>
      <div class="es-tile">
        <span class="es-tile__n">{{ loading ? "—" : counts.off }}</span>
        <span class="es-tile__label">{{ $t("emailTurnedOff") }}</span>
      </div>
      <div :class="['es-tile', { 'es-tile--warn': counts.missing > 0 }]">
        <span class="es-tile__n">
          {{ loading ? "—" : counts.missing }}
          <Icon v-if="counts.missing > 0" name="material-symbols:warning-outline-rounded" size="1.2rem" class="es-warn-icon" />
        </span>
        <span class="es-tile__label">{{ $t("emailNoAddress") }}</span>
      </div>
    </div>

    <div class="es-body">
      <p v-if="!loading && counts.missing > 0" class="es-warn" role="status">
        <Icon name="material-symbols:warning-outline-rounded" size="1.15rem" class="es-warn__icon" />
        {{ $t("emailMissingWarning", { n: counts.missing }, counts.missing) }}
      </p>

      <v-text-field
        v-if="rows.length > 8"
        v-model="search"
        class="es-search"
        variant="outlined"
        density="compact"
        rounded="lg"
        color="primary"
        hide-details
        clearable
        :placeholder="$t('searchNameOrEmail')"
        :aria-label="$t('Search')"
      >
        <template #prepend-inner>
          <Icon name="material-symbols:search-rounded" size="1.2rem" class="es-search__icon" />
        </template>
      </v-text-field>

      <p v-if="!loading && rows.length == 0" class="es-empty">{{ $t("noEmailRecipients") }}</p>
      <p v-else-if="!loading && shown.length == 0" class="es-empty">{{ $t("noMatch") }}</p>
      <ul v-else class="es-list">
        <li v-for="r in shown" :key="r.USER_NAME" :class="['es-person', { 'es-person--off': !emailOn(r) }]">
          <span class="es-person__text">
            <span class="es-person__name">{{ nameOf(r) }}</span>
            <span class="es-person__user">{{ r.USER_NAME }}</span>
          </span>
          <span class="es-person__email">
            <span v-if="(r.EMAIL ?? '').trim()" class="es-email">{{ r.EMAIL }}</span>
            <span v-else :class="['es-tag', { 'es-tag--warn': emailOn(r) }]">
              <Icon v-if="emailOn(r)" name="material-symbols:warning-outline-rounded" size="0.9rem" class="es-warn-icon" />
              {{ $t("emailNoAddress") }}
            </span>
          </span>
          <v-switch
            :model-value="emailOn(r)"
            :loading="busy == r.USER_NAME"
            :disabled="!!busy"
            :aria-label="$t('emailForNamed', { name: nameOf(r) })"
            color="primary"
            density="compact"
            hide-details
            inset
            class="es-person__switch"
            @update:model-value="onSwitch(r, !!$event)"
          />
        </li>
      </ul>
    </div>

    <notification-email-add-dialog ref="addDialog" :project-id="props.projectId" :people="users" :rows="rows" @changed="loadRows" />
    <notification-email-test-dialog ref="testDialog" :people="testPeople" />
  </project-detail-section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ projectId: string }>();
const emit = defineEmits<{ count: [number] }>();

const nuxtApp: any = useNuxtApp();
const { t, locale } = useI18n();
const roleStore = useRoleStore();
const loginStore = useLoginStore();

const loading = ref(true);
const rows = ref<EmailSettingModel[]>([]);
const users = ref<UserRoleModel[]>([]);
const search = ref("");
const busy = ref("");
const addDialog = ref();
const testDialog = ref();

const counts = computed(() => emailCounts(rows.value));
const shown = computed(() => searchEmailRows(sortEmailRows(rows.value), search.value));
const nameOf = (p: { USER_NAME: string; FULL_NAME_LA?: string | null; FULL_NAME_EN?: string | null }) =>
  (locale.value == "en" ? p.FULL_NAME_EN || p.FULL_NAME_LA : p.FULL_NAME_LA) || p.USER_NAME;
// Who a test can go to: me, the recipients, then the system's users
const testPeople = computed(() => {
  const me = loginStore.loginUser;
  return [...(me?.USER_NAME ? [me as any] : []), ...rows.value, ...users.value];
});

const loadRows = async () => {
  const r = (await notificationService.emails({ project_id: props.projectId })) as ResponseModel;
  rows.value = dataOf<EmailSettingModel>(r);
  if (r.ERROR_CODE != "00") nuxtApp.$openAlert("E", r.ERROR_CODE + ": " + r.ERROR_DESC);
  emit("count", counts.value.on);
};

const onSwitch = async (r: EmailSettingModel, on: boolean) => {
  busy.value = r.USER_NAME;
  const result: ResponseModel = await notificationService.setEmail({
    user_names: r.USER_NAME,
    project_id: props.projectId,
    on,
    // The server sets this from the session; sent for setups with the permission check off
    action_by: loginStore.loginUser?.USER_NAME,
  });
  busy.value = "";
  if (result.ERROR_CODE != "00") {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    return;
  }
  await loadRows();
};

// CSV of every row (not just the search), headings in the chosen language
const onExport = () => {
  const head = [t("UserName"), t("name"), t("email"), t("status"), t("lastChanged")];
  const body = sortEmailRows(rows.value).map((r) => [
    r.USER_NAME,
    nameOf(r),
    r.EMAIL ?? "",
    emailOn(r) ? t("emailReceiving") : t("emailTurnedOff"),
    r.MODIFIED_AT ?? "",
  ]);
  const url = URL.createObjectURL(new Blob([toCsv(head, body)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `email-${props.projectId}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

onMounted(async () => {
  await Promise.all([loadRows(), roleStore.acGetRoleDetailList({ project_id: props.projectId, role_id: "" })]);
  users.value = [...roleStore.getUserRoleList];
  loading.value = false;
});
</script>

<style scoped>
.es-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}
.es-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.es-tiles {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  background: var(--color-line);
  border-bottom: 1px solid var(--color-line);
}
.es-tile {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px 18px;
  background: var(--color-surface);
}
.es-tile__n {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-strong);
}
.es-tile__label {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.es-tile__n {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.es-tile--warn {
  box-shadow: inset 0 -3px 0 rgb(var(--v-theme-warning));
}
/* The warning yellow is too light for text: icons, borders and fills only */
.es-warn-icon {
  color: rgb(var(--v-theme-warning));
}
.es-body {
  padding: 16px 18px;
}
.es-warn {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 12px;
  padding: 10px 12px;
  border: 1px solid rgba(var(--v-theme-warning), 0.4);
  border-radius: 8px;
  background: rgba(var(--v-theme-warning), 0.08);
  color: var(--color-text-strong);
}
.es-warn__icon {
  flex: none;
  margin-top: 2px;
  color: rgb(var(--v-theme-warning));
}
.es-search {
  max-width: 360px;
  margin-bottom: 8px;
}
.es-search__icon {
  color: var(--color-text-subtle);
}
.es-empty {
  color: var(--color-text-subtle);
}
.es-list {
  list-style: none;
}
.es-person {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
  border-bottom: 1px solid var(--color-line);
}
.es-person:last-child {
  border-bottom: 0;
}
.es-person__text {
  display: flex;
  flex-direction: column;
  width: 220px;
  min-width: 0;
}
.es-person__name {
  color: var(--color-text-strong);
}
.es-person--off .es-person__name,
.es-person--off .es-email {
  color: var(--color-text-subtle);
}
.es-person__user {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  color: var(--color-text-subtle);
}
.es-person__email {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
.es-email {
  color: var(--color-text-strong);
}
.es-tag {
  padding: 0 8px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface-page);
  font-size: 12px;
  color: var(--color-text-subtle);
}
.es-tag--warn {
  gap: 4px;
  border-color: rgb(var(--v-theme-warning));
  background: rgba(var(--v-theme-warning), 0.1);
  color: var(--color-text-strong);
}
.es-person__switch {
  flex: none;
}
@media (max-width: 599px) {
  .es-tiles {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .es-tile {
    padding: 12px;
  }
  .es-person {
    flex-wrap: wrap;
    row-gap: 0;
  }
  .es-person__text {
    width: auto;
    flex: 1;
  }
  .es-person__email {
    order: 3;
    flex-basis: 100%;
    padding-bottom: 6px;
  }
  .es-search {
    max-width: none;
  }
}
</style>
