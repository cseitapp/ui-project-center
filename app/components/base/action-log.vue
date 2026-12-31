<template>
  <!-- Action log table. The page says where rows come from (loader) and who its people are, for names and the user filter. -->
  <v-card class="log-card" rounded="lg" elevation="0">
    <div class="log-card__toolbar">
      <v-autocomplete
        :model-value="user"
        class="log-card__user"
        :items="userItems"
        :label="$t('user')"
        variant="outlined"
        density="compact"
        rounded="lg"
        color="primary"
        hide-details
        clearable
        @update:model-value="(v: string | null) => emit('update:user', v ? String(v) : null)"
      />
      <v-select
        v-model="filterType"
        class="log-card__filter"
        :items="typeItems"
        :label="$t('actionType')"
        variant="outlined"
        density="compact"
        rounded="lg"
        color="primary"
        hide-details
        clearable
      />
      <v-select
        v-if="props.passcodeType"
        v-model="filterPurpose"
        class="log-card__filter"
        :items="purposeItems"
        :label="$t('passcodeType')"
        variant="outlined"
        density="compact"
        rounded="lg"
        color="primary"
        hide-details
        clearable
      />
      <v-chip-group v-model="days" mandatory class="log-card__days" :aria-label="$t('period')">
        <v-chip
          v-for="d in DAYS"
          :key="d"
          :value="d"
          variant="outlined"
          size="small"
          class="log-chip"
          selected-class="log-chip--on"
        >
          {{ $t("lastDays", { n: d }) }}
        </v-chip>
      </v-chip-group>
    </div>

    <v-data-table
      v-model:page="page"
      class="log-card__grid"
      :headers="headers"
      :items="shown"
      :items-per-page="20"
      :items-per-page-options="[20, 50, 100]"
      :items-per-page-text="$t('itemShowing')"
      :hide-default-header="mobile"
      :loading="loading"
      item-value="ID"
      density="comfortable"
    >
      <template v-if="mobile" #item="{ item }: any">
        <tr class="log-row-mobile">
          <td>
            <div class="log-row-mobile__top">
              <span class="log-row-mobile__tags">
                <span :class="['log-type', { 'log-type--failed': failed(item) }]">{{ typeName(item.ACTION_TYPE) }}</span>
                <span v-if="props.passcodeType && item.PUREPOSE" class="log-purpose">{{ item.PUREPOSE }}</span>
              </span>
              <span class="log-date">{{ item.ACTION_AT }}</span>
            </div>
            <div class="log-person">
              <span class="log-person__name">{{ personName(item) }}</span>
              <span class="log-code">{{ item.USER_NAME }}</span>
            </div>
            <div class="log-row-mobile__meta">
              {{ $t("doneBy") }}: {{ byName(item) || item.ACTION_BY || "—" }}
              <template v-if="failed(item)"> · <span class="log-failed">{{ $t("actionFailed") }}</span></template>
            </div>
            <div v-if="item.ACTION_REASON" class="log-row-mobile__meta">{{ item.ACTION_REASON }}</div>
          </td>
        </tr>
      </template>

      <template #item.ACTION_AT="{ item }: any">
        <span class="log-date">{{ item.ACTION_AT }}</span>
      </template>

      <template #item.USER_NAME="{ item }: any">
        <div class="log-person">
          <span class="log-person__name">{{ personName(item) }}</span>
          <span class="log-code">{{ item.USER_NAME }}</span>
        </div>
      </template>

      <template #item.ACTION_TYPE="{ item }: any">
        <span class="log-type">{{ typeName(item.ACTION_TYPE) }}</span>
      </template>

      <template #item.PUREPOSE="{ item }: any">
        <span v-if="item.PUREPOSE" class="log-purpose">{{ item.PUREPOSE }}</span>
        <span v-else class="log-muted">—</span>
      </template>

      <template #item.ACTION_BY="{ item }: any">
        <div class="log-person">
          <span v-if="byName(item)">{{ byName(item) }}</span>
          <span class="log-code">{{ item.ACTION_BY || "—" }}</span>
        </div>
      </template>

      <template #item.ACTION_STATUS="{ item }: any">
        <span v-if="failed(item)" class="log-status log-status--failed">
          <Icon name="material-symbols:error-outline-rounded" size="1rem" />
          {{ $t("actionFailed") }}
        </span>
        <span v-else class="log-status">
          <Icon name="material-symbols:check-rounded" size="1rem" />
          {{ $t("actionDone") }}
        </span>
      </template>

      <template #item.ACTION_REASON="{ item }: any">
        <span v-if="item.ACTION_REASON" class="log-reason">{{ item.ACTION_REASON }}</span>
        <span v-else class="log-muted">—</span>
      </template>

      <template #no-data>
        <div class="log-empty">
          <Icon name="material-symbols:history-rounded" size="2.5rem" class="log-empty__icon" />
          <p class="log-empty__title">{{ $t("noActionLog") }}</p>
          <p class="log-empty__hint">{{ $t("noActionLogHint", { n: days }) }}</p>
        </div>
      </template>
    </v-data-table>
  </v-card>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

type Person = { USER_NAME: string; FULL_NAME_LA?: string | null; FULL_NAME_EN?: string | null };
const props = defineProps<{
  user: string | null;
  people: Person[];
  loader: (query: { user_name: string; days: number }) => Promise<UserActionLogModel[]>;
  // Show the passcode type column and filter (passcode page)
  passcodeType?: boolean;
}>();
const emit = defineEmits<{ "update:user": [string | null] }>();

const { t, te, locale } = useI18n();
const { smAndDown: mobile } = useDisplay();

const DAYS = [7, 30, 90];
const days = ref(30);
const filterType = ref<string | null>(null);
const filterPurpose = ref<string | null>(null);
const page = ref(1);
const loading = ref(false);
const rows = ref<UserActionLogModel[]>([]);

const en = computed(() => locale.value == "en");
const failed = (r: UserActionLogModel) => r.ACTION_STATUS == "F";

// Names of the people of this system come from the users list; others from the log itself
const peopleByName = computed(() => {
  const map = new Map<string, Person>();
  for (const u of props.people) map.set(String(u.USER_NAME).toUpperCase(), u);
  return map;
});
const personName = (r: UserActionLogModel) => {
  const u = peopleByName.value.get(r.USER_NAME);
  return (en.value ? u?.FULL_NAME_EN || r.FULL_NAME_EN : null) || u?.FULL_NAME_LA || r.FULL_NAME_LA || r.USER_NAME;
};
// Name of whoever did it, or "" when the log and the users list don't know them
const byName = (r: UserActionLogModel) => {
  const u = peopleByName.value.get(String(r.ACTION_BY ?? "").toUpperCase());
  return (
    (en.value ? u?.FULL_NAME_EN || r.ACTION_BY_NAME_EN : null) || u?.FULL_NAME_LA || r.ACTION_BY_NAME_LA || ""
  );
};

// "RESET DEVICE" → actionTypes.RESET_DEVICE; unknown types are shown as they are
const typeKey = (type: string) => "actionTypes." + String(type ?? "").trim().toUpperCase().replace(/\s+/g, "_");
const typeName = (type: string) => (te(typeKey(type)) ? t(typeKey(type)) : type);

const userItems = computed(() => {
  const seen = new Map<string, string>();
  for (const u of props.people) {
    const name = String(u.USER_NAME).toUpperCase();
    if (!seen.has(name)) seen.set(name, `${(en.value && u.FULL_NAME_EN) || u.FULL_NAME_LA || name} · ${name}`);
  }
  return [...seen].map(([value, title]) => ({ value, title }));
});
const typeItems = computed(() =>
  [...new Set(rows.value.map((r) => r.ACTION_TYPE))].map((v) => ({ value: v, title: typeName(v) }))
);
const purposeItems = computed(() =>
  [...new Set(rows.value.map((r) => r.PUREPOSE).filter((v): v is string => !!v))].sort()
);
const shown = computed(() =>
  rows.value.filter(
    (r) =>
      (!filterType.value || r.ACTION_TYPE == filterType.value) &&
      (!filterPurpose.value || r.PUREPOSE == filterPurpose.value)
  )
);

const headers = computed<any[]>(() =>
  mobile.value
    ? [{ title: t("actionLog"), key: "ACTION_AT", sortable: false }]
    : [
        { title: t("time"), key: "ACTION_AT", align: "start", sortable: false, width: 170 },
        { title: t("user"), key: "USER_NAME", align: "start", sortable: false },
        { title: t("actionType"), key: "ACTION_TYPE", align: "start", sortable: false },
        ...(props.passcodeType ? [{ title: t("passcodeType"), key: "PUREPOSE", align: "start", sortable: false }] : []),
        { title: t("doneBy"), key: "ACTION_BY", align: "start", sortable: false },
        { title: t("status"), key: "ACTION_STATUS", align: "start", sortable: false },
        { title: t("reason"), key: "ACTION_REASON", align: "start", sortable: false },
      ]
);

const load = async () => {
  loading.value = true;
  rows.value = await props.loader({ user_name: props.user ?? "", days: days.value });
  loading.value = false;
  page.value = 1;
  if (filterType.value && !typeItems.value.some((o) => o.value == filterType.value)) filterType.value = null;
  if (filterPurpose.value && !purposeItems.value.includes(filterPurpose.value)) filterPurpose.value = null;
};
watch(() => [props.loader, props.user, days.value], load, { immediate: true });
watch([filterType, filterPurpose], () => (page.value = 1));

defineExpose({ load });
</script>

<style scoped>
.log-card {
  border: 1px solid var(--color-line);
  overflow: hidden;
}
.log-card__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.log-card__user {
  flex: 1 1 220px;
  max-width: 300px;
}
.log-card__filter {
  flex: 0 1 180px;
  min-width: 150px;
}
.log-card__days {
  margin-left: auto;
}

/* Choice chips, as on the menu form */
.log-chip {
  border-color: var(--color-line-strong) !important;
  border-radius: 8px !important;
  color: var(--color-text-strong) !important;
}
.log-chip--on {
  border-color: var(--color-primary) !important;
  background: color-mix(in srgb, var(--color-primary) 8%, transparent) !important;
  color: var(--color-primary-dark) !important;
  font-weight: 600;
}

/* Quiet table: overrides the global .v-table styles in vuetify.css */
.log-card__grid {
  color: var(--color-text-strong) !important;
  font-size: var(--font-size-root) !important;
}
.log-card__grid :deep(thead) {
  background-color: transparent !important;
}
.log-card__grid :deep(thead th) {
  background-color: var(--color-surface-page) !important;
  color: var(--color-text-subtle) !important;
  font-size: var(--font-size-small);
  font-weight: 600 !important;
  border-bottom: 1px solid var(--color-line) !important;
  white-space: nowrap;
}
.log-card__grid :deep(tbody tr) {
  background-color: transparent !important;
}
.log-card__grid :deep(tbody tr:hover) {
  background-color: var(--color-surface-page) !important;
}
.log-card__grid :deep(tbody td) {
  border-bottom: 1px solid var(--color-line) !important;
  height: 60px !important;
}
.log-card__grid :deep(.v-data-table-footer) {
  border-top: 0;
  background-color: transparent;
  color: var(--color-text-subtle);
  font-size: var(--font-size-small);
}

.log-date {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.log-person {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.log-person__name {
  font-weight: 600;
}
.log-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
  white-space: nowrap;
}
.log-type {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  background: var(--color-surface-page);
  border: 1px solid var(--color-line);
  font-size: var(--font-size-small);
  white-space: nowrap;
}
.log-purpose {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  white-space: nowrap;
}
.log-row-mobile__tags {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
}
.log-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--color-text-subtle);
  white-space: nowrap;
}
.log-status--failed,
.log-failed {
  color: rgb(var(--v-theme-error));
  font-weight: 600;
}
.log-reason {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.log-muted {
  color: var(--color-text-subtle);
}

.log-row-mobile td {
  padding-top: 10px !important;
  padding-bottom: 10px !important;
}
.log-row-mobile__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
  font-size: var(--font-size-small);
}
.log-type--failed {
  border-color: rgb(var(--v-theme-error));
}
.log-row-mobile__meta {
  margin-top: 2px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}

.log-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
  text-align: center;
}
.log-empty__icon {
  color: var(--color-line-strong);
  margin-bottom: 8px;
}
.log-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.log-empty__hint {
  margin-top: 4px;
  color: var(--color-text-subtle);
}

@media (max-width: 599px) {
  .log-card__toolbar {
    padding: 12px;
  }
  .log-card__user,
  .log-card__filter {
    flex: 1 1 100%;
    max-width: none;
  }
  .log-card__days {
    margin-left: 0;
  }
}
</style>
