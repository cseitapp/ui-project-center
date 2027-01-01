<template>
  <div class="hi-page">
    <nuxt-link :to="backTo" class="hi-page__back">
      <Icon name="material-symbols:arrow-back-rounded" size="1.1rem" />
      {{ systemName || $t("backToList") }}
    </nuxt-link>

    <header class="hi-head">
      <span class="hi-head__icon">
        <Icon :name="item?.PRO_ICON || 'material-symbols:manage-history-rounded'" size="1.6rem" />
      </span>
      <div class="hi-head__text">
        <div class="hi-head__title-row">
          <h1 class="hi-head__title">{{ allSystems ? $t("changeHistoryAll") : $t("changeHistory") }}</h1>
          <span v-if="item" class="hi-head__code">{{ item.PRO_ID }}</span>
        </div>
        <p class="hi-head__sub">{{ $t("auditHeadNote") }}</p>
      </div>
      <div class="hi-head__actions">
        <v-btn variant="outlined" rounded="lg" height="40" class="text-none hi-neutral" @click="onLoad">
          <Icon name="material-symbols:refresh-rounded" size="1.2rem" class="mr-1" />
          {{ $t("refresh") }}
        </v-btn>
        <v-btn
          variant="outlined"
          rounded="lg"
          height="40"
          class="text-none hi-neutral"
          :disabled="filteredList.length == 0"
          @click="onExport"
        >
          <Icon name="material-symbols:download-rounded" size="1.2rem" class="mr-1" />
          {{ $t("exportCsv") }}
        </v-btn>
      </div>
    </header>

    <v-card class="hi-card" rounded="lg" elevation="0">
      <div class="hi-card__toolbar">
        <v-text-field
          v-model="txtSearch"
          class="hi-card__search"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
          :placeholder="$t('searchAuditHint')"
          :aria-label="$t('Search')"
        >
          <template #prepend-inner>
            <Icon name="material-symbols:search-rounded" size="1.25rem" class="hi-muted" />
          </template>
        </v-text-field>
        <v-select
          v-model="entity"
          class="hi-card__filter"
          :items="entityItems"
          :label="$t('type')"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
        />
        <v-select
          v-if="allSystems"
          v-model="system"
          class="hi-card__filter hi-card__filter--wide"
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
          class="hi-card__filter"
          :items="dayItems"
          :label="$t('period')"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
        />
        <p class="hi-card__note">
          {{ $t("auditListNote", { n: filteredList.length }, filteredList.length) }}
          <span v-if="truncated" class="hi-card__more">{{ $t("auditTruncated", { n: dataList.length, total }) }}</span>
        </p>
      </div>

      <ul v-if="pageList.length" class="hi-list">
        <project-audit-entry
          v-for="r in pageList"
          :key="r.AUDIT_ID"
          :log="r"
          :system-name="allSystems ? systemOf(r.PRO_ID) : ''"
        />
      </ul>
      <div v-else class="hi-empty">
        <Icon name="material-symbols:manage-history-rounded" size="2.5rem" class="hi-empty__icon" />
        <p class="hi-empty__title">{{ dataList.length == 0 ? $t("auditNone") : $t("auditNoneFound") }}</p>
        <v-btn v-if="dataList.length > 0" variant="outlined" rounded="lg" class="text-none mt-3 hi-neutral" @click="txtSearch = ''">
          {{ $t("clearFilter") }}
        </v-btn>
      </div>

      <div v-if="pages > 1" class="hi-card__pager">
        <v-pagination v-model="page" :length="pages" :total-visible="mobile ? 3 : 7" density="comfortable" rounded="lg" />
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

definePageMeta({
  layout: "custom",
  middleware: ["auth", "menu"],
  menuPath: "/project",
});

const PER_PAGE = 20;

const nuxtApp: any = useNuxtApp();
const route: any = useRoute();
const { t, te, locale } = useI18n();
const { smAndDown: mobile } = useDisplay();

const projectStore = useProjectStore();
const loginStore = useLoginStore();
const auditStore = useAuditStore();

// /project/history/all: every system, for ADMIN / DEV of CSE Community
const allSystems = computed(() => route.params.id == "all");
const item = ref<ProjectListModel>();
const dataList = ref<AuditLogModel[]>([]);
const total = ref(0);
const limit = ref(0);

const en = computed(() => locale.value == "en");
const nameOfSystem = (p?: ProjectListModel) => (en.value ? p?.PRO_NAME_EN || p?.PRO_NAME_LA : p?.PRO_NAME_LA) || "";
const systemName = computed(() => nameOfSystem(item.value));
const systemOf = (id: string) => nameOfSystem(projectStore.getProjectList.find((p) => p.PRO_ID == id)) || id;
const backTo = computed(() => (item.value ? "/project/details/" + item.value.PRO_ID : "/project"));

// ---- Filters: type, system and period at the API, the search here ----
const txtSearch = ref<string>(route.query.user ? String(route.query.user) : "");
const entity = ref("");
const system = ref("");
const days = ref(30);
const page = ref(1);
const entityItems = computed(() => [
  { value: "", title: t("allTypes") },
  ...AUDIT_ENTITIES.map((e) => ({ value: e, title: te("auditEntity." + e) ? t("auditEntity." + e) : e })),
]);
const systemItems = computed(() => [
  { value: "", title: t("allSystems") },
  ...projectStore.getProjectList.map((p) => ({ value: p.PRO_ID, title: `${p.PRO_ID} · ${nameOfSystem(p)}` })),
]);
const dayItems = computed(() => [7, 30, 90, 365].map((n) => ({ value: n, title: t("lastNDays", { n }) })));

const filteredList = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  return q ? dataList.value.filter((r) => auditSearchText(r).includes(q)) : dataList.value;
});
const pages = computed(() => Math.ceil(filteredList.value.length / PER_PAGE));
const pageList = computed(() => filteredList.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));
// The API stopped at its limit: there are more changes than shown
const truncated = computed(() => limit.value > 0 && dataList.value.length >= limit.value && total.value > dataList.value.length);

watch(txtSearch, () => (page.value = 1));
watch([entity, system, days], () => onLoad());

// ---- CSV: one line per change, what changed in one column ----
const fieldName = (f: string) => (te("auditField." + f) ? t("auditField." + f) : f);
const onExport = () => {
  const head = [t("time"), t("system"), t("type"), t("auditActionColumn"), t("auditTarget"), t("auditChangedBy"), t("auditChangedByName"), t("ipAddress"), t("auditDetails")];
  const body = filteredList.value.map((r) => [
    r.CREATED_AT,
    r.PRO_ID,
    te("auditEntity." + r.ENTITY) ? t("auditEntity." + r.ENTITY) : r.ENTITY,
    te("auditAction." + r.ACTION) ? t("auditAction." + r.ACTION) : r.ACTION,
    r.TARGET ?? "",
    r.ACTION_BY ?? "",
    (en.value ? r.ACTION_BY_EN || r.ACTION_BY_LA : r.ACTION_BY_LA) ?? "",
    r.IP_ADDRESS ?? "",
    auditSummary(auditChanges(r), fieldName) + (auditMore(r) ? " " + t("auditMore", { n: auditMore(r) }) : ""),
  ]);
  const url = URL.createObjectURL(new Blob([toCsv(head, body)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `history-${allSystems.value ? "all" : item.value?.PRO_ID}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// ---- Load ----
onMounted(async () => {
  if (allSystems.value && !loginStore.isAdmin && !loginStore.isDev) {
    nuxtApp.$openAlert("E", t("noPermission")).then(() => nuxtApp.$router.push("/project"));
    return;
  }
  nuxtApp.$openLoading();
  if (projectStore.getProjectList.length <= 0) {
    await projectStore.acGetProjectList({ status: "", type: "" });
  }
  nuxtApp.$closeLoading();
  if (!allSystems.value) {
    item.value = projectStore.getProjectList.find((el) => el.PRO_ID == route.params.id);
    if (!item.value) {
      nuxtApp.$openAlert("E", t("noProjectInfo")).then(() => nuxtApp.$router.push("/project"));
      return;
    }
  }
  await onLoad();
});

const onLoad = async () => {
  if (!allSystems.value && !item.value) return;
  nuxtApp.$openLoading();
  const result: ResponseModel = await auditStore.acGetAuditLog({
    project_id: allSystems.value ? system.value : item.value!.PRO_ID,
    entity: entity.value,
    days: days.value,
  });
  nuxtApp.$closeLoading();
  if (result.ERROR_CODE != "00") {
    const denied = result.ERROR_CODE == "403";
    nuxtApp
      .$openAlert("E", denied ? t("noPermission") : result.ERROR_CODE + ": " + result.ERROR_DESC)
      .then(() => denied && nuxtApp.$router.push(backTo.value));
    return;
  }
  dataList.value = auditStore.auditList;
  total.value = auditStore.auditTotal;
  limit.value = auditStore.auditLimit;
  page.value = 1;
};
</script>

<style scoped>
.hi-page__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  color: var(--color-text-subtle);
  text-decoration: none;
}
.hi-page__back:hover {
  color: var(--color-primary);
}
.hi-page__back:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 2px;
}

.hi-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}
.hi-head__icon {
  display: grid;
  place-items: center;
  flex: 0 0 48px;
  height: 48px;
  border-radius: 10px;
  background: rgb(var(--v-theme-primary), 0.1);
  color: var(--color-primary);
}
.hi-head__text {
  min-width: 0;
}
.hi-head__title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 12px;
}
.hi-head__title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.hi-head__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  padding: 1px 7px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface);
  color: var(--color-text-strong);
}
.hi-head__sub {
  color: var(--color-text-subtle);
}
.hi-head__actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
  flex-shrink: 0;
}
.hi-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}

.hi-card {
  border: 1px solid var(--color-line);
  overflow: hidden;
}
.hi-card__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.hi-card__search {
  flex: 1 1 260px;
  max-width: 340px;
}
.hi-card__filter {
  flex: 0 1 180px;
  min-width: 150px;
}
.hi-card__filter--wide {
  flex-basis: 240px;
}
.hi-card__note {
  width: 100%;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.hi-card__more {
  display: block;
  margin-top: 2px;
  color: var(--color-text-strong);
  font-weight: 600;
}
.hi-card__pager {
  padding: 8px;
  border-top: 1px solid var(--color-line);
}
.hi-muted {
  color: var(--color-text-subtle);
}
.hi-list {
  list-style: none;
}

.hi-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
}
.hi-empty__icon {
  color: var(--color-line-strong);
  margin-bottom: 8px;
}
.hi-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}

@media (max-width: 599px) {
  .hi-head {
    flex-wrap: wrap;
  }
  .hi-head__title {
    font-size: 20px;
  }
  .hi-head__actions {
    width: 100%;
    margin-left: 0;
  }
  .hi-head__actions > * {
    flex: 1;
  }
  .hi-card__toolbar {
    padding: 12px;
  }
  .hi-card__search,
  .hi-card__filter {
    flex: 1 1 100%;
    max-width: none;
  }
}
</style>
