<template>
  <!-- Push notifications of a system: who turned which group off in the app, and switches an admin
       can change for them. No row in NOTIFICATION_SETTING means on. Admin and dev only. -->
  <project-detail-section :title="$t('pushNotifications')" :hint="$t('pushNotificationsHint')">
    <template #action>
      <v-progress-circular v-if="loading" indeterminate size="18" width="2" color="primary" class="mr-2" />
      <v-btn variant="outlined" rounded="lg" class="text-none ps-neutral" :disabled="loading" @click="dialog.show()">
        <Icon name="material-symbols:tune-rounded" size="1.1rem" class="mr-1" />
        {{ $t("setForPerson") }}
      </v-btn>
    </template>

    <div class="ps-codes">
      <div v-for="c in activeCodes" :key="c.NOTI_CODE" class="ps-code">
        <span class="ps-code__n">{{ loading ? "—" : offByCode.get(normCode(c.NOTI_CODE)) ?? 0 }}</span>
        <span class="ps-code__label">{{ $t("pushOffIn", { name: c.NOTI_NAME || c.NOTI_CODE }) }}</span>
      </div>
    </div>

    <div class="ps-people">
      <h3 class="ps-label">{{ $t("peopleWithPushOff") }}</h3>
      <p v-if="!loading && people.length == 0" class="ps-ok">
        <Icon name="material-symbols:check-circle-outline-rounded" size="1.1rem" />
        {{ $t("everyoneGetsPush") }}
      </p>
      <ul v-else class="ps-list">
        <li v-for="p in people" :key="p.USER_NAME" class="ps-person">
          <span class="ps-person__text">
            <span class="ps-person__name">{{ nameOf(p) }}</span>
            <span class="ps-person__user">{{ p.USER_NAME }}</span>
          </span>
          <span class="ps-person__codes">
            <span v-for="code in p.codes" :key="code" class="ps-tag">{{ codeName(code) }}</span>
          </span>
          <v-btn
            icon=""
            variant="text"
            size="small"
            class="no-print"
            :aria-label="$t('pushForPersonNamed', { name: nameOf(p) })"
            @click="dialog.show(p.USER_NAME)"
          >
            <Icon name="material-symbols:tune-rounded" size="1.15rem" />
          </v-btn>
        </li>
      </ul>
    </div>

    <notification-push-person-dialog
      ref="dialog"
      :project-id="props.projectId"
      :codes="codes"
      :settings="settings"
      :people="users"
      @changed="loadSettings"
    />
  </project-detail-section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ projectId: string }>();
const emit = defineEmits<{ count: [number] }>();

const { locale } = useI18n();
const roleStore = useRoleStore();

const loading = ref(true);
const codes = ref<NotificationCodeModel[]>([]);
const settings = ref<PushSettingModel[]>([]);
const users = ref<UserRoleModel[]>([]);
const dialog = ref();

const activeCodes = computed(() => codes.value.filter((c) => (c.NOTI_STATUS ?? "A") == "A"));
const offByCode = computed(() => pushOffByCode(settings.value));
const people = computed(() => peopleWithPushOff(settings.value));
const codeName = (code: string) => codes.value.find((c) => normCode(c.NOTI_CODE) == code)?.NOTI_NAME || code;
const nameOf = (p: { USER_NAME: string; FULL_NAME_LA?: string | null; FULL_NAME_EN?: string | null }) =>
  (locale.value == "en" ? p.FULL_NAME_EN || p.FULL_NAME_LA : p.FULL_NAME_LA) || p.USER_NAME;

const loadSettings = async () => {
  const r = (await notificationService.push({ project_id: props.projectId })) as ResponseModel;
  settings.value = dataOf<PushSettingModel>(r);
  emit("count", people.value.length);
};

onMounted(async () => {
  const [c] = await Promise.all([
    notificationService.codes(),
    loadSettings(),
    roleStore.acGetRoleDetailList({ project_id: props.projectId, role_id: "" }),
  ]);
  codes.value = dataOf<NotificationCodeModel>(c as ResponseModel);
  users.value = [...roleStore.getUserRoleList];
  loading.value = false;
});
</script>

<style scoped>
.ps-codes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 1px;
  background: var(--color-line);
  border-bottom: 1px solid var(--color-line);
}
.ps-code {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px 18px;
  background: var(--color-surface);
}
.ps-code__n {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-strong);
}
.ps-code__label {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.ps-people {
  padding: 16px 18px;
}
.ps-label {
  margin-bottom: 10px;
  font-size: var(--font-size-small);
  font-weight: 600;
  color: var(--color-text-subtle);
}
.ps-ok {
  display: flex;
  align-items: center;
  gap: 6px;
  color: rgb(var(--v-theme-success));
}
.ps-list {
  list-style: none;
}
.ps-person {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 0;
  border-bottom: 1px solid var(--color-line);
}
.ps-person:last-child {
  border-bottom: 0;
}
.ps-person__text {
  display: flex;
  flex-direction: column;
  min-width: 160px;
}
.ps-person__name {
  color: var(--color-text-strong);
}
.ps-person__user {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  color: var(--color-text-subtle);
}
.ps-person__codes {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  flex: 1;
}
.ps-tag {
  padding: 0 8px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface-page);
  font-size: 12px;
  color: var(--color-text-strong);
}
.ps-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
@media (max-width: 599px) {
  .ps-person {
    flex-wrap: wrap;
  }
  .ps-person__text {
    min-width: 0;
    flex: 1;
  }
  .ps-person__codes {
    order: 3;
    flex-basis: 100%;
  }
}
</style>
