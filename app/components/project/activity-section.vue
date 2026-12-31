<template>
  <!-- The last actions on this system's users (device and password resets, locks...). Admin and dev only. -->
  <project-detail-section :title="$t('recentActivity')" :hint="$t('lastNDays', { n: DAYS })">
    <template #action>
      <v-btn
        variant="text"
        color="primary"
        rounded="lg"
        size="small"
        class="text-none"
        :to="{ path: '/project/user/' + props.projectId, query: { tab: 'log' } }"
      >
        {{ $t("seeAllHistory") }}
        <Icon name="material-symbols:arrow-forward-rounded" size="1rem" class="ml-1" />
      </v-btn>
    </template>

    <p v-if="loading" class="ac-empty">…</p>
    <p v-else-if="rows.length == 0" class="ac-empty">{{ $t("noRecentActivity") }}</p>
    <ul v-else class="ac-list">
      <li v-for="r in rows" :key="r.ID" class="ac-row">
        <span :class="['ac-type', { 'ac-type--failed': r.ACTION_STATUS == 'F' }]">
          <Icon :name="r.ACTION_STATUS == 'F' ? 'material-symbols:error-outline-rounded' : 'material-symbols:history-rounded'" size="1rem" />
          {{ typeName(r.ACTION_TYPE) }}
        </span>
        <span class="ac-who">
          <span class="ac-who__name">{{ personOf(r) }}</span>
          <span v-if="personOf(r) != r.USER_NAME" class="ac-who__code">{{ r.USER_NAME }}</span>
        </span>
        <span class="ac-by">{{ byOf(r) }}</span>
        <span class="ac-at">{{ r.ACTION_AT }}</span>
      </li>
    </ul>
  </project-detail-section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const DAYS = 30;
const SHOW = 10;

const props = defineProps<{ projectId: string }>();
const emit = defineEmits<{ count: [number] }>();

const { t, te, locale } = useI18n();
const userStore = useUserStore();

const loading = ref(true);
const rows = ref<UserActionLogModel[]>([]);

const en = computed(() => locale.value == "en");
const personOf = (r: UserActionLogModel) => (en.value ? r.FULL_NAME_EN || r.FULL_NAME_LA : r.FULL_NAME_LA) || r.USER_NAME;
const byOf = (r: UserActionLogModel) =>
  (en.value ? r.ACTION_BY_NAME_EN || r.ACTION_BY_NAME_LA : r.ACTION_BY_NAME_LA) || r.ACTION_BY || "—";
const typeKey = (type: string) => "actionTypes." + String(type ?? "").trim().toUpperCase().replace(/\s+/g, "_");
const typeName = (type: string) => (te(typeKey(type)) ? t(typeKey(type)) : type);

onMounted(async () => {
  await userStore.acGetActionLog({ project_id: props.projectId, user_name: "", days: DAYS });
  const all = userStore.actionLogList;
  rows.value = all.slice(0, SHOW);
  loading.value = false;
  emit("count", all.length);
});
</script>

<style scoped>
.ac-empty {
  padding: 24px 18px;
  color: var(--color-text-subtle);
}
.ac-list {
  list-style: none;
}
.ac-row {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.6fr) minmax(0, 1.2fr) auto;
  align-items: center;
  gap: 4px 16px;
  padding: 10px 18px;
}
.ac-row + .ac-row {
  border-top: 1px solid var(--color-line);
}
.ac-type {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text-strong);
  font-weight: 600;
}
.ac-type :deep(svg) {
  color: var(--color-text-subtle);
  flex-shrink: 0;
}
.ac-type--failed,
.ac-type--failed :deep(svg) {
  color: rgb(var(--v-theme-error));
}
.ac-who {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.ac-who__name {
  color: var(--color-text-strong);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ac-who__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.ac-by {
  color: var(--color-text-subtle);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ac-at {
  font-size: var(--font-size-small);
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
  white-space: nowrap;
}
@media (max-width: 759px) {
  .ac-row {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .ac-who,
  .ac-by {
    grid-column: 1 / -1;
  }
  .ac-at {
    grid-column: 2;
    grid-row: 1;
  }
}
</style>
