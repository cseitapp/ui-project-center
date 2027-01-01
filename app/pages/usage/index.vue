<template>
  <div class="us-page">
    <header class="us-head">
      <span class="us-head__icon">
        <Icon name="material-symbols:monitoring-rounded" size="1.6rem" />
      </span>
      <div class="us-head__text">
        <h1 class="us-head__title">{{ $t("usageTitle") }}</h1>
        <p class="us-head__sub">{{ $t("usageSub") }}</p>
      </div>
    </header>

    <div class="us-filters">
      <v-select
        v-model="system"
        class="us-filters__system"
        :items="systemItems"
        :label="$t('system')"
        variant="outlined"
        density="compact"
        rounded="lg"
        color="primary"
        hide-details
      />
      <v-select
        v-model="days"
        class="us-filters__days"
        :items="dayItems"
        :label="$t('period')"
        variant="outlined"
        density="compact"
        rounded="lg"
        color="primary"
        hide-details
      />
      <v-btn variant="outlined" rounded="lg" height="40" class="text-none us-neutral" @click="onLoad">
        <Icon name="material-symbols:refresh-rounded" size="1.2rem" class="mr-1" />
        {{ $t("refresh") }}
      </v-btn>
    </div>

    <template v-if="usage">
      <section class="us-tiles" :aria-label="$t('usageSummary')">
        <div class="us-tile">
          <p class="us-tile__label">
            <span class="us-dot" aria-hidden="true" />
            {{ $t("onlineNow") }}
          </p>
          <p class="us-tile__value">{{ fmt(usage.onlineUsers) }}</p>
          <p class="us-tile__note">{{ $t("usagePeople") }}</p>
        </div>
        <div class="us-tile">
          <p class="us-tile__label">{{ $t("usageActiveToday") }}</p>
          <p class="us-tile__value">{{ fmt(totals.activeToday) }}</p>
          <p class="us-tile__note">{{ $t("usagePeople") }}</p>
        </div>
        <div class="us-tile">
          <p class="us-tile__label">{{ $t("usageLoginsPeriod") }}</p>
          <p class="us-tile__value">{{ fmt(totals.logins) }}</p>
          <p class="us-tile__note">{{ $t("lastNDays", { n: usage.days }) }}</p>
        </div>
        <button v-if="!system" type="button" class="us-tile us-tile--button" :disabled="idle.length == 0" @click="showIdle">
          <p class="us-tile__label">{{ $t("usageIdleSystems") }}</p>
          <p :class="['us-tile__value', { 'us-tile__value--warn': idle.length > 0 }]">{{ idle.length }}</p>
          <p class="us-tile__note">{{ $t("usageIdleNote", { n: IDLE_DAYS }) }}</p>
        </button>
        <div v-else class="us-tile">
          <p class="us-tile__label">{{ $t("usageUsers30") }}</p>
          <p class="us-tile__value">{{ fmt(usage.systems[0]?.USERS_30 ?? 0) }}</p>
          <p class="us-tile__note">{{ $t("usagePeople") }}</p>
        </div>
      </section>

      <v-card class="us-card" rounded="lg" elevation="0">
        <div class="us-card__head">
          <div>
            <h2 class="us-card__title">{{ $t("usagePerDay") }}</h2>
            <p class="us-card__hint">{{ $t("usageMetricHint." + metric) }}</p>
          </div>
          <div class="us-card__tools">
            <v-chip-group v-model="metric" mandatory class="us-chips" :aria-label="$t('usageMetricLabel')">
              <v-chip
                v-for="m in USAGE_METRICS"
                :key="m"
                :value="m"
                variant="outlined"
                size="small"
                class="us-chip"
                selected-class="us-chip--on"
              >
                {{ $t("usageMetric." + m) }}
              </v-chip>
            </v-chip-group>
            <v-btn
              variant="text"
              size="small"
              rounded="lg"
              class="text-none"
              :aria-pressed="asTable"
              @click="asTable = !asTable"
            >
              <Icon :name="asTable ? 'material-symbols:bar-chart-rounded' : 'material-symbols:table-rows-outline-rounded'" size="1.1rem" class="mr-1" />
              {{ asTable ? $t("usageShowChart") : $t("usageShowTable") }}
            </v-btn>
          </div>
        </div>
        <div class="us-card__body">
          <usage-daily-chart v-if="!asTable" :days="filled" :metric="metric" :label="$t('usagePerDay')" />
          <div v-else class="us-daytable">
            <v-table density="compact">
              <thead>
                <tr>
                  <th>{{ $t("date") }}</th>
                  <th v-for="m in USAGE_METRICS" :key="m" class="text-end">{{ $t("usageMetric." + m) }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="d in [...filled].reverse()" :key="d.USAGE_DATE">
                  <td class="us-num">{{ longDate(d.USAGE_DATE) }}</td>
                  <td v-for="m in USAGE_METRICS" :key="m" class="text-end us-num">
                    {{ d[m] == null ? "—" : fmt(d[m] as number) }}
                  </td>
                </tr>
              </tbody>
            </v-table>
          </div>
          <p v-if="hasUnknown && metric == 'ACTIVE_USERS'" class="us-card__note">{{ $t("usageActiveUnknown") }}</p>
        </div>
      </v-card>

      <v-card class="us-card" rounded="lg" elevation="0">
        <div class="us-card__head">
          <div>
            <h2 class="us-card__title">{{ $t("usageBusyHours") }}</h2>
            <p class="us-card__hint">{{ $t("usageBusyHint", { n: Math.min(usage.days, 90) }) }}</p>
          </div>
        </div>
        <div class="us-card__body">
          <usage-hour-heatmap :hours="usage.hours" />
        </div>
      </v-card>

      <v-card ref="systemsCard" class="us-card" rounded="lg" elevation="0">
        <div class="us-card__head">
          <div>
            <h2 class="us-card__title">{{ $t("usageBySystem") }}</h2>
            <p class="us-card__hint">{{ $t("usageBySystemHint", { n: usage.days }) }}</p>
          </div>
          <v-chip-group v-if="!system" v-model="onlyIdle" class="us-chips" :aria-label="$t('status')">
            <v-chip :value="true" variant="outlined" size="small" class="us-chip" selected-class="us-chip--on" filter>
              {{ $t("usageIdleOnly") }}
              <span class="us-chip__n">{{ idle.length }}</span>
            </v-chip>
          </v-chip-group>
        </div>
        <v-data-table
          class="us-grid"
          :headers="headers"
          :items="systemRows"
          :items-per-page="10"
          :items-per-page-text="$t('itemShowing')"
          :hide-default-header="mobile"
          item-value="PRO_ID"
          density="comfortable"
          :row-props="rowProps"
          @click:row="openSystem"
        >
          <template #item.PRO_ID="{ item }: any">
            <div class="us-sys">
              <span class="us-sys__icon"><Icon :name="item.PRO_ICON || 'gg:website'" size="1.1rem" /></span>
              <span class="us-sys__text">
                <span class="us-sys__name">{{ nameOf(item) }}</span>
                <span class="us-code">{{ item.PRO_ID }}</span>
              </span>
              <span v-if="isIdle(item)" class="us-idle">
                <Icon name="material-symbols:schedule-outline-rounded" size="0.9rem" />
                {{ $t("usageIdleBadge", { n: IDLE_DAYS }) }}
              </span>
            </div>
            <div v-if="mobile" class="us-sys__meta">
              <span>{{ $t("onlineNow") }} {{ item.ONLINE_USERS }}</span>
              <span>{{ $t("usageUsers30") }} {{ item.USERS_30 }}</span>
              <span>{{ $t("usageMetric.LOGINS") }} {{ fmt(item.LOGINS) }}</span>
              <span>{{ $t("usageLastUsed") }} {{ item.LAST_USED_AT || $t("usageNever") }}</span>
            </div>
          </template>
          <template #item.ONLINE_USERS="{ item }: any">
            <span :class="['us-num', { 'us-online': item.ONLINE_USERS > 0 }]">
              <span v-if="item.ONLINE_USERS > 0" class="us-dot" aria-hidden="true" />
              {{ item.ONLINE_USERS }}
            </span>
          </template>
          <template #item.USERS_30="{ item }: any"><span class="us-num">{{ fmt(item.USERS_30) }}</span></template>
          <template #item.LOGINS="{ item }: any"><span class="us-num">{{ fmt(item.LOGINS) }}</span></template>
          <template #item.LAST_USED_AT="{ item }: any">
            <span class="us-num">{{ item.LAST_USED_AT || $t("usageNever") }}</span>
          </template>
          <template #no-data>
            <p class="us-empty">{{ $t("usageNoSystems") }}</p>
          </template>
        </v-data-table>
      </v-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

definePageMeta({
  layout: "custom",
  middleware: ["auth", "menu"],
});

const nuxtApp: any = useNuxtApp();
const route: any = useRoute();
const { t, locale } = useI18n();
const { smAndDown: mobile } = useDisplay();
const loginStore = useLoginStore();
const usageStore = useUsageStore();

const usage = ref<UsageResult | null>(null);
// Systems the caller may see: the list of the first load for every system
const allSystems = ref<UsageSystem[]>([]);
const system = ref<string>(route.query.system ? String(route.query.system) : "");
const days = ref(30);
const metric = ref<UsageMetric>("ACTIVE_USERS");
// Until someone picks a measure, it follows the data (see defaultMetric)
let metricPicked = false;
watch(metric, () => (metricPicked = true), { flush: "sync" });
const asTable = ref(false);
const onlyIdle = ref(false);
const systemsCard = ref();

const en = computed(() => locale.value == "en");
const nameOf = (s: UsageSystem) => (en.value ? s.PRO_NAME_EN || s.PRO_NAME_LA : s.PRO_NAME_LA) || s.PRO_ID;
const fmt = (n: number) => Number(n || 0).toLocaleString("en-US");

const systemItems = computed(() => [
  { value: "", title: t("allSystems") },
  ...allSystems.value.map((s) => ({ value: s.PRO_ID, title: `${s.PRO_ID} · ${nameOf(s)}` })),
]);
const dayItems = computed(() => [7, 30, 90, 365].map((n) => ({ value: n, title: t("lastNDays", { n }) })));

const filled = computed(() => (usage.value ? fillDays(usage.value.daily, usage.value.days) : []));
const totals = computed(() => usageTotals(filled.value));
const hasUnknown = computed(() => filled.value.some((d) => d.ACTIVE_USERS == null));
const idle = computed(() => (usage.value?.systems ?? []).filter(isIdle));
const systemRows = computed(() => (onlyIdle.value ? idle.value : (usage.value?.systems ?? [])));

const showIdle = () => {
  onlyIdle.value = true;
  nextTick(() => systemsCard.value?.$el?.scrollIntoView({ behavior: "smooth", block: "start" }));
};

const headers = computed<any[]>(() =>
  mobile.value
    ? [{ title: t("system"), key: "PRO_ID", sortable: false }]
    : [
        { title: t("system"), key: "PRO_ID", align: "start" },
        { title: t("onlineNow"), key: "ONLINE_USERS", align: "end" },
        { title: t("usageUsers30"), key: "USERS_30", align: "end" },
        { title: t("usageMetric.LOGINS"), key: "LOGINS", align: "end" },
        { title: t("usageLastUsed"), key: "LAST_USED_AT", align: "end", sortRaw: (a: UsageSystem, b: UsageSystem) => (b.IDLE_DAYS ?? 1e9) - (a.IDLE_DAYS ?? 1e9) },
      ]
);

// The Session page of a system is for ADMIN / DEV of CSE Community
const canOpen = computed(() => loginStore.isAdmin || loginStore.isDev);
const rowProps = () => (canOpen.value ? { class: "us-row--link" } : {});
const openSystem = (_: Event, { item }: { item: UsageSystem }) => {
  if (canOpen.value) navigateTo("/project/session/" + item.PRO_ID);
};

watch([system, days], () => onLoad());
watch(system, (v) => {
  onlyIdle.value = false;
  const { system: _, ...query } = route.query;
  navigateTo({ query: v ? { ...query, system: v } : query }, { replace: true });
});

const onLoad = async () => {
  nuxtApp.$openLoading();
  const result: ResponseModel = await usageStore.acGetUsage({ project_id: system.value, days: days.value });
  nuxtApp.$closeLoading();
  if (result.ERROR_CODE != "00") {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    return;
  }
  usage.value = usageStore.usage;
  if (!metricPicked) {
    metric.value = defaultMetric(filled.value);
    metricPicked = false;
  }
  if (!system.value) allSystems.value = usage.value?.systems ?? [];
  else if (allSystems.value.length == 0) {
    // Opened on one system: the list for the filter comes from every system
    const all = await usageService.stats({ project_id: "", days: 7 });
    if (all.ERROR_CODE == "00") allSystems.value = dataOf<UsageSystem>(all);
  }
};
onMounted(onLoad);
</script>

<style scoped>
.us-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}
.us-head__icon {
  display: grid;
  place-items: center;
  flex: 0 0 48px;
  height: 48px;
  border-radius: 10px;
  background: rgb(var(--v-theme-primary), 0.1);
  color: var(--color-primary);
}
.us-head__title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.us-head__sub {
  color: var(--color-text-subtle);
}
.us-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}

.us-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}
.us-filters__system {
  flex: 0 1 320px;
  min-width: 220px;
}
.us-filters__days {
  flex: 0 1 180px;
  min-width: 150px;
}

.us-tiles {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
.us-tile {
  padding: 16px 18px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface);
  text-align: left;
  color: inherit;
  font: inherit;
}
.us-tile--button {
  cursor: pointer;
}
.us-tile--button:hover:not(:disabled) {
  border-color: var(--color-primary);
}
.us-tile--button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
.us-tile--button:disabled {
  cursor: default;
}
.us-tile__label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--font-size-small);
  font-weight: 600;
  color: var(--color-text-subtle);
}
.us-tile__value {
  margin-top: 6px;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-strong);
}
.us-tile__value--warn {
  color: rgb(var(--v-theme-warning));
}
.us-tile__note {
  margin-top: 2px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.us-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgb(var(--v-theme-success));
  box-shadow: 0 0 0 3px rgb(var(--v-theme-success), 0.18);
}

.us-card {
  border: 1px solid var(--color-line);
  margin-bottom: 16px;
  overflow: hidden;
}
.us-card__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--color-line);
}
.us-card__title {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text-strong);
}
.us-card__hint {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.us-card__tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.us-card__body {
  padding: 16px 18px;
}
.us-card__note {
  margin-top: 8px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.us-chips :deep(.v-slide-group__content) {
  gap: 6px;
}
.us-chip {
  margin: 0 !important;
  border-color: var(--color-line-strong) !important;
  border-radius: 8px !important;
  color: var(--color-text-strong) !important;
}
.us-chip--on {
  border-color: var(--color-primary) !important;
  background: color-mix(in srgb, var(--color-primary) 8%, transparent) !important;
  color: var(--color-primary-dark) !important;
  font-weight: 600;
}
:root[data-theme="dark"] .us-chip--on {
  color: var(--color-text-strong) !important;
}
.us-chip__n {
  margin-left: 6px;
  font-variant-numeric: tabular-nums;
  opacity: 0.75;
}
.us-daytable {
  max-height: 320px;
  overflow: auto;
}
.us-num {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.us-online {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  color: rgb(var(--v-theme-success));
}

.us-grid {
  color: var(--color-text-strong) !important;
  font-size: var(--font-size-root) !important;
}
.us-grid :deep(thead th) {
  background-color: var(--color-surface-page) !important;
  color: var(--color-text-subtle) !important;
  font-size: var(--font-size-small);
  font-weight: 600 !important;
  border-bottom: 1px solid var(--color-line) !important;
  white-space: nowrap;
}
.us-grid :deep(tbody tr) {
  background-color: transparent !important;
}
.us-grid :deep(tbody tr.us-row--link) {
  cursor: pointer;
}
.us-grid :deep(tbody tr:hover) {
  background-color: var(--color-surface-page) !important;
}
.us-grid :deep(tbody td) {
  border-bottom: 1px solid var(--color-line) !important;
  height: 60px !important;
}
.us-grid :deep(.v-data-table-footer) {
  color: var(--color-text-subtle);
  font-size: var(--font-size-small);
}
.us-sys {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 10px;
}
.us-sys__icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: rgb(var(--v-theme-primary), 0.1);
  color: var(--color-primary);
}
.us-sys__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.us-sys__name {
  font-weight: 600;
}
.us-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  color: var(--color-text-subtle);
}
.us-idle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 8px;
  border: 1px solid rgb(var(--v-theme-warning), 0.6);
  border-radius: 6px;
  font-size: var(--font-size-small);
  color: var(--color-text-strong);
}
.us-idle :deep(svg) {
  color: rgb(var(--v-theme-warning));
}
.us-sys__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 12px;
  margin: 4px 0 8px 40px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.us-empty {
  padding: 32px 16px;
  color: var(--color-text-subtle);
}

@media (max-width: 959px) {
  .us-tiles {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 599px) {
  .us-head__title {
    font-size: 20px;
  }
  .us-filters__system,
  .us-filters__days {
    flex: 1 1 100%;
  }
  .us-tile__value {
    font-size: 26px;
  }
  .us-card__head,
  .us-card__body {
    padding: 12px 14px;
  }
}
</style>
