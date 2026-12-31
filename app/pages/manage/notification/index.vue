<template>
  <div class="nm-page">
    <header class="nm-head">
      <div class="nm-head__text">
        <h1 class="nm-head__title">{{ $t("notificationSettings") }}</h1>
        <p class="nm-head__sub">{{ $t("notificationSettingsSub") }}</p>
      </div>
      <v-btn v-if="tab != 'email'" color="primary" variant="flat" rounded="lg" height="40" class="text-none nm-head__add" @click="onAdd">
        <Icon name="material-symbols:add-rounded" size="1.2rem" class="nm-head__btn-icon mr-1" />
        {{ tab == "types" ? $t("addNotificationType") : $t("addNotificationGroup") }}
      </v-btn>
    </header>

    <div class="nm-tabs" role="tablist" :aria-label="$t('notificationSettings')">
      <button
        v-for="t in tabs"
        :key="t.key"
        type="button"
        role="tab"
        :aria-selected="tab == t.key"
        :class="['nm-tab', { 'nm-tab--on': tab == t.key }]"
        @click="setTab(t.key)"
      >
        {{ t.title }}
        <span class="nm-tab__count">{{ t.count }}</span>
      </button>
    </div>

    <v-card class="nm-table" rounded="lg" elevation="0">
      <div class="nm-table__toolbar">
        <v-text-field
          v-model="txtSearch"
          class="nm-table__search"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
          :placeholder="tab == 'email' ? $t('searchSystem') : $t('searchCodeOrName')"
          :aria-label="$t('Search')"
        >
          <template #prepend-inner>
            <Icon name="material-symbols:search-rounded" size="1.25rem" class="nm-table__search-icon" />
          </template>
        </v-text-field>
        <v-select
          v-if="tab == 'types'"
          v-model="filterGroup"
          class="nm-table__filter"
          :items="groupItems"
          :label="$t('notificationGroup')"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
        />
        <v-select
          v-if="tab != 'email'"
          v-model="filterStatus"
          class="nm-table__filter"
          :items="statusItems"
          :label="$t('status')"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
        />
        <v-btn v-if="hasFilter" variant="text" color="primary" rounded="lg" class="text-none" @click="clearFilters">
          {{ $t("clearFilter") }}
        </v-btn>
      </div>

      <!-- Types -->
      <v-data-table
        v-if="tab == 'types'"
        class="nm-table__grid"
        :headers="typeHeaders"
        :items="typeRows"
        :items-per-page="-1"
        :hide-default-header="mobile"
        item-value="N_TYPE_CODE"
        density="comfortable"
        hide-default-footer
      >
        <template v-if="mobile" #item="{ item }: any">
          <tr class="nm-row-mobile">
            <td>
              <div class="nm-type">
                <notification-type-badge :picture="item.N_PICTURE" :color="item.BG_COLOR" />
                <div class="nm-type__text">
                  <span class="nm-type__name">{{ item.N_TYPE_NAME || item.N_TYPE_CODE }}</span>
                  <span class="nm-row-mobile__meta">
                    <span class="nm-code">{{ item.N_TYPE_CODE }}</span>
                    <span :class="['nm-status', { 'nm-status--off': !on(item.N_STATUS) }]">{{ on(item.N_STATUS) ? $t("statusOn") : $t("statusOff") }}</span>
                    <span class="nm-muted">{{ $t("sentTimes", { n: item.SENT_COUNT }, item.SENT_COUNT) }}</span>
                  </span>
                </div>
              </div>
            </td>
            <td class="text-end nm-row-mobile__action">
              <notification-row-actions :active="on(item.N_STATUS)" :delete-blocked="typeDeleteBlocked(item)" @edit="typeDialog.openEdit(item)" @toggle="onToggleType(item)" @delete="onDeleteType(item)" />
            </td>
          </tr>
        </template>

        <template #item.N_TYPE_NAME="{ item }: any">
          <div class="nm-type">
            <notification-type-badge :picture="item.N_PICTURE" :color="item.BG_COLOR" />
            <div class="nm-type__text">
              <span class="nm-type__name">{{ item.N_TYPE_NAME || "—" }}</span>
              <span class="nm-code">{{ item.N_TYPE_CODE }}</span>
            </div>
          </div>
        </template>
        <template #item.N_TYPE_GROUP="{ item }: any">
          <span>{{ item.GROUP_NAME || item.N_TYPE_GROUP || "—" }}</span>
          <span v-if="item.N_TYPE_GROUP" class="nm-code nm-code--after">{{ item.N_TYPE_GROUP }}</span>
        </template>
        <template #item.BG_COLOR="{ item }: any">
          <span v-if="item.BG_COLOR" class="nm-color">
            <span class="nm-color__dot" :style="{ background: item.BG_COLOR }" />
            <span class="nm-code">{{ item.BG_COLOR }}</span>
          </span>
          <span v-else class="nm-muted">—</span>
        </template>
        <template #item.SENT_COUNT="{ item }: any">
          <span class="nm-num">{{ item.SENT_COUNT.toLocaleString() }}</span>
        </template>
        <template #item.LAST_SENT_AT="{ item }: any">
          <span :class="item.LAST_SENT_AT ? '' : 'nm-muted'">{{ item.LAST_SENT_AT?.slice(0, 16) || $t("neverSent") }}</span>
        </template>
        <template #item.N_STATUS="{ item }: any">
          <span :class="['nm-status', { 'nm-status--off': !on(item.N_STATUS) }]">{{ on(item.N_STATUS) ? $t("statusOn") : $t("statusOff") }}</span>
        </template>
        <template #item.ACTION="{ item }: any">
          <notification-row-actions :active="on(item.N_STATUS)" :delete-blocked="typeDeleteBlocked(item)" @edit="typeDialog.openEdit(item)" @toggle="onToggleType(item)" @delete="onDeleteType(item)" />
        </template>
        <template #no-data>
          <div class="nm-empty">
            <Icon name="material-symbols:notifications-off-outline-rounded" size="2.5rem" class="nm-empty__icon" />
            <p class="nm-empty__title">{{ types.length ? $t("noMatch") : $t("noNotificationTypeYet") }}</p>
          </div>
        </template>
      </v-data-table>

      <!-- Groups -->
      <v-data-table
        v-else-if="tab == 'groups'"
        class="nm-table__grid"
        :headers="codeHeaders"
        :items="codeRows"
        :items-per-page="-1"
        :hide-default-header="mobile"
        item-value="NOTI_CODE"
        density="comfortable"
        hide-default-footer
      >
        <template v-if="mobile" #item="{ item }: any">
          <tr class="nm-row-mobile">
            <td>
              <div class="nm-type__text">
                <span class="nm-type__name">{{ item.NOTI_NAME || item.NOTI_CODE }}</span>
                <span class="nm-row-mobile__meta">
                  <span class="nm-code">{{ item.NOTI_CODE }}</span>
                  <span :class="['nm-status', { 'nm-status--off': !on(item.NOTI_STATUS) }]">{{ on(item.NOTI_STATUS) ? $t("statusOn") : $t("statusOff") }}</span>
                  <span class="nm-muted">{{ $t("typeCount", { n: item.TYPE_COUNT }, item.TYPE_COUNT) }}</span>
                </span>
              </div>
            </td>
            <td class="text-end nm-row-mobile__action">
              <notification-row-actions :active="on(item.NOTI_STATUS)" :toggle-blocked="isGeneral(item)" :delete-blocked="codeDeleteBlocked(item)" @edit="codeDialog.openEdit(item)" @toggle="onToggleCode(item)" @delete="onDeleteCode(item)" />
            </td>
          </tr>
        </template>

        <template #item.NOTI_NAME="{ item }: any">
          <div class="nm-type__text">
            <span class="nm-type__name">
              {{ item.NOTI_NAME || "—" }}
              <span v-if="isGeneral(item)" class="nm-fallback">{{ $t("fallbackGroup") }}</span>
            </span>
            <span class="nm-code">{{ item.NOTI_CODE }}</span>
          </div>
        </template>
        <template #item.CHANNEL_ID="{ item }: any">
          <span class="nm-code">{{ item.CHANNEL_ID || "—" }}</span>
        </template>
        <template #item.TYPE_COUNT="{ item }: any">
          <button v-if="item.TYPE_COUNT" type="button" class="nm-link" @click="showTypesOf(item.NOTI_CODE)">
            {{ $t("typeCount", { n: item.TYPE_COUNT }, item.TYPE_COUNT) }}
          </button>
          <span v-else class="nm-muted">{{ $t("typeCount", { n: 0 }, 0) }}</span>
        </template>
        <template #item.PUSH_OFF_COUNT="{ item }: any">
          <span :class="['nm-num', { 'nm-muted': !item.PUSH_OFF_COUNT }]">{{ item.PUSH_OFF_COUNT }}</span>
        </template>
        <template #item.NOTI_STATUS="{ item }: any">
          <span :class="['nm-status', { 'nm-status--off': !on(item.NOTI_STATUS) }]">{{ on(item.NOTI_STATUS) ? $t("statusOn") : $t("statusOff") }}</span>
        </template>
        <template #item.ACTION="{ item }: any">
          <notification-row-actions :active="on(item.NOTI_STATUS)" :toggle-blocked="isGeneral(item)" :delete-blocked="codeDeleteBlocked(item)" @edit="codeDialog.openEdit(item)" @toggle="onToggleCode(item)" @delete="onDeleteCode(item)" />
        </template>
        <template #no-data>
          <div class="nm-empty">
            <Icon name="material-symbols:category-outline-rounded" size="2.5rem" class="nm-empty__icon" />
            <p class="nm-empty__title">{{ codes.length ? $t("noMatch") : $t("noNotificationGroupYet") }}</p>
          </div>
        </template>
      </v-data-table>

      <!-- Email of every system; the switches are on each system's page -->
      <v-data-table
        v-else
        class="nm-table__grid"
        :headers="emailHeaders"
        :items="emailRows"
        :items-per-page="-1"
        :hide-default-header="mobile"
        item-value="PRO_ID"
        density="comfortable"
        hide-default-footer
      >
        <template v-if="mobile" #item="{ item }: any">
          <tr class="nm-row-mobile">
            <td>
              <div class="nm-type__text">
                <nuxt-link :to="emailLink(item)" class="nm-type__name nm-syslink">{{ systemName(item) }}</nuxt-link>
                <span class="nm-row-mobile__meta">
                  <span class="nm-code">{{ item.PRO_ID }}</span>
                  <span :class="item.ON_COUNT ? '' : 'nm-muted'">{{ $t("emailReceivingN", { n: item.ON_COUNT }, item.ON_COUNT) }}</span>
                  <span v-if="item.NO_EMAIL_COUNT" class="nm-warn">
                    <Icon name="material-symbols:warning-outline-rounded" size="0.9rem" class="nm-warn__icon" />
                    {{ $t("emailNoAddressN", { n: item.NO_EMAIL_COUNT }, item.NO_EMAIL_COUNT) }}
                  </span>
                </span>
              </div>
            </td>
            <td class="text-end nm-row-mobile__action">
              <v-btn icon="" variant="text" size="small" :to="emailLink(item)" :aria-label="$t('openEmailOfNamed', { name: systemName(item) })">
                <Icon name="material-symbols:chevron-right-rounded" size="1.3rem" />
              </v-btn>
            </td>
          </tr>
        </template>

        <template #item.PRO_NAME_LA="{ item }: any">
          <div class="nm-type__text">
            <nuxt-link :to="emailLink(item)" class="nm-type__name nm-syslink">{{ systemName(item) }}</nuxt-link>
            <span class="nm-code">{{ item.PRO_ID }}</span>
          </div>
        </template>
        <template #item.ON_COUNT="{ item }: any">
          <span :class="['nm-num', { 'nm-muted': !item.ON_COUNT }]">{{ item.ON_COUNT }}</span>
        </template>
        <template #item.OFF_COUNT="{ item }: any">
          <span :class="['nm-num', { 'nm-muted': !item.OFF_COUNT }]">{{ item.OFF_COUNT }}</span>
        </template>
        <template #item.NO_EMAIL_COUNT="{ item }: any">
          <span v-if="item.NO_EMAIL_COUNT" class="nm-num nm-warn">
            <Icon name="material-symbols:warning-outline-rounded" size="1rem" class="nm-warn__icon" />
            {{ item.NO_EMAIL_COUNT }}
          </span>
          <span v-else class="nm-num nm-muted">0</span>
        </template>
        <template #item.LAST_CHANGED_AT="{ item }: any">
          <span :class="item.LAST_CHANGED_AT ? '' : 'nm-muted'">{{ item.LAST_CHANGED_AT?.slice(0, 16) || "—" }}</span>
        </template>
        <template #item.ACTION="{ item }: any">
          <v-btn icon="" variant="text" size="small" :to="emailLink(item)" :aria-label="$t('openEmailOfNamed', { name: systemName(item) })">
            <Icon name="material-symbols:chevron-right-rounded" size="1.3rem" />
          </v-btn>
        </template>
        <template #no-data>
          <div class="nm-empty">
            <Icon name="material-symbols:mail-outline-rounded" size="2.5rem" class="nm-empty__icon" />
            <p class="nm-empty__title">{{ emailSummary.length ? $t("noMatch") : $t("noSystemsYet") }}</p>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <notification-type-dialog ref="typeDialog" :codes="codes" :colors="types.map((t) => t.BG_COLOR)" @saved="onLoad" />
    <notification-code-dialog ref="codeDialog" @saved="onLoad" />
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
const route = useRoute();
const { t, locale } = useI18n();
const { smAndDown: mobile } = useDisplay();
const loginStore = useLoginStore();

const types = ref<NotificationTypeModel[]>([]);
const codes = ref<NotificationCodeModel[]>([]);
const emailSummary = ref<EmailSummaryModel[]>([]);
const typeDialog = ref();
const codeDialog = ref();

// The tab stays in the URL (?tab=groups, ?tab=email) so a link or a reload opens it again
type Tab = "types" | "groups" | "email";
const tabOf = (v: unknown): Tab => (v == "groups" || v == "email" ? v : "types");
const tab = ref<Tab>(tabOf(route.query.tab));
const setTab = (key: string) => {
  tab.value = tabOf(key);
  navigateTo({ query: { ...route.query, tab: tab.value == "types" ? undefined : tab.value } }, { replace: true });
};
const tabs = computed(() => [
  { key: "types", title: t("notificationTypes"), count: types.value.length },
  { key: "groups", title: t("notificationGroups"), count: codes.value.length },
  // Systems where someone gets email
  { key: "email", title: t("emailTab"), count: emailSummary.value.filter((x) => x.ON_COUNT > 0).length },
]);

const on = (status: string | null) => (status ?? "A") == "A";
const isGeneral = (c: NotificationCodeModel) => normCode(c.NOTI_CODE) == "GENERAL";

// Search and filters
const txtSearch = ref("");
const filterStatus = ref<string | null>(null);
const filterGroup = ref<string | null>(null);
const statusItems = computed(() => [
  { value: "A", title: t("statusOn") },
  { value: "U", title: t("statusOff") },
]);
const groupItems = computed(() => codes.value.map((c) => ({ value: c.NOTI_CODE, title: c.NOTI_NAME || c.NOTI_CODE })));
const hasFilter = computed(
  () => !!txtSearch.value || (tab.value != "email" && filterStatus.value != null) || (tab.value == "types" && filterGroup.value != null)
);
const clearFilters = () => {
  txtSearch.value = "";
  filterStatus.value = null;
  filterGroup.value = null;
};
const matches = (q: string, ...values: (string | null)[]) => !q || values.some((v) => (v ?? "").toLowerCase().includes(q));
const typeRows = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  return types.value.filter(
    (x) =>
      (filterStatus.value == null || (on(x.N_STATUS) ? "A" : "U") == filterStatus.value) &&
      (filterGroup.value == null || normCode(x.N_TYPE_GROUP) == normCode(filterGroup.value)) &&
      matches(q, x.N_TYPE_CODE, x.N_TYPE_NAME)
  );
});
const codeRows = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  return codes.value.filter(
    (x) => (filterStatus.value == null || (on(x.NOTI_STATUS) ? "A" : "U") == filterStatus.value) && matches(q, x.NOTI_CODE, x.NOTI_NAME, x.CHANNEL_ID)
  );
});
// Systems that use email first, then by code
const systemName = (x: EmailSummaryModel) => (locale.value == "en" ? x.PRO_NAME_EN || x.PRO_NAME_LA : x.PRO_NAME_LA) || x.PRO_ID;
const emailLink = (x: EmailSummaryModel) => `/project/details/${x.PRO_ID}#email`;
const emailRows = computed(() => {
  const q = (txtSearch.value ?? "").trim().toLowerCase();
  return emailSummary.value
    .filter((x) => matches(q, x.PRO_ID, x.PRO_NAME_LA, x.PRO_NAME_EN))
    .sort((a, b) => Number(b.ON_COUNT > 0) - Number(a.ON_COUNT > 0) || a.PRO_ID.localeCompare(b.PRO_ID));
});
const emailHeaders = computed<any[]>(() =>
  mobile.value
    ? [
        { title: t("system"), key: "PRO_NAME_LA" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 48 },
      ]
    : [
        { title: t("system"), key: "PRO_NAME_LA", sortable: false },
        { title: t("emailReceiving"), key: "ON_COUNT", align: "end" },
        { title: t("emailTurnedOff"), key: "OFF_COUNT", align: "end" },
        { title: t("emailNoAddress"), key: "NO_EMAIL_COUNT", align: "end" },
        { title: t("lastChanged"), key: "LAST_CHANGED_AT", sortable: false },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 56 },
      ]
);

const showTypesOf = (code: string) => {
  clearFilters();
  filterGroup.value = code;
  setTab("types");
};

const typeHeaders = computed<any[]>(() =>
  mobile.value
    ? [
        { title: t("notificationTypes"), key: "N_TYPE_NAME" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 48 },
      ]
    : [
        { title: t("notificationTypes"), key: "N_TYPE_NAME" },
        { title: t("notificationGroup"), key: "N_TYPE_GROUP" },
        { title: t("backgroundColor"), key: "BG_COLOR", sortable: false },
        { title: t("sentCount"), key: "SENT_COUNT", align: "end" },
        { title: t("lastSentAt"), key: "LAST_SENT_AT", sortable: false },
        { title: t("status"), key: "N_STATUS" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 56 },
      ]
);
const codeHeaders = computed<any[]>(() =>
  mobile.value
    ? [
        { title: t("notificationGroups"), key: "NOTI_NAME" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 48 },
      ]
    : [
        { title: t("notificationGroups"), key: "NOTI_NAME" },
        { title: t("androidChannel"), key: "CHANNEL_ID" },
        { title: t("notificationTypes"), key: "TYPE_COUNT" },
        { title: t("pushOffPeople"), key: "PUSH_OFF_COUNT", align: "end" },
        { title: t("status"), key: "NOTI_STATUS" },
        { title: "", key: "ACTION", align: "end", sortable: false, width: 56 },
      ]
);

// Why a row can't be deleted ("" when it can); the database refuses these too
const typeDeleteBlocked = (x: NotificationTypeModel) =>
  x.SENT_COUNT > 0 ? t("typeWasSent", { n: x.SENT_COUNT.toLocaleString() }) : "";
const codeDeleteBlocked = (c: NotificationCodeModel) =>
  isGeneral(c)
    ? t("generalAlwaysOn")
    : c.TYPE_COUNT > 0
      ? t("groupHasTypes", { n: c.TYPE_COUNT }, c.TYPE_COUNT)
      : c.PUSH_OFF_COUNT > 0
        ? t("groupHasPushSettings")
        : "";

onMounted(onLoad);
async function onLoad() {
  nuxtApp.$openLoading();
  const [a, b, c] = await Promise.all([notificationService.types(), notificationService.codes(), notificationService.emailSummary()]);
  nuxtApp.$closeLoading();
  types.value = dataOf<NotificationTypeModel>(a as ResponseModel);
  codes.value = dataOf<NotificationCodeModel>(b as ResponseModel);
  emailSummary.value = dataOf<EmailSummaryModel>(c as ResponseModel);
  for (const r of [a, b, c] as ResponseModel[]) if (r.ERROR_CODE != "00") nuxtApp.$openAlert("E", r.ERROR_CODE + ": " + r.ERROR_DESC);
}

const onAdd = () => (tab.value == "types" ? typeDialog.value.openAdd() : codeDialog.value.openAdd());

function confirmThen(question: string, run: () => Promise<ResponseModel>) {
  nuxtApp
    .$openAlert("Q", question)
    .then(async () => {
      nuxtApp.$openLoading();
      const result = await run();
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(onLoad);
      else nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    })
    .catch(() => {});
}
const user = () => loginStore.loginUser?.USER_NAME;
const typeBody = (x: NotificationTypeModel, extra: object) => ({
  code: x.N_TYPE_CODE,
  name: x.N_TYPE_NAME,
  picture: x.N_PICTURE ?? "",
  status: x.N_STATUS ?? "A",
  color: x.BG_COLOR ?? "",
  group: x.N_TYPE_GROUP,
  user: user(),
  ...extra,
});
const onToggleType = (x: NotificationTypeModel) =>
  confirmThen(t(on(x.N_STATUS) ? "confirmTurnOffNamed" : "confirmTurnOnNamed", { name: x.N_TYPE_NAME || x.N_TYPE_CODE }), () =>
    notificationService.saveType(typeBody(x, { status: on(x.N_STATUS) ? "U" : "A", action: ACTION_CODE.UPDATE }))
  );
const onDeleteType = (x: NotificationTypeModel) => {
  if (typeDeleteBlocked(x)) return;
  confirmThen(t("confirmDeleteNamed", { name: x.N_TYPE_NAME || x.N_TYPE_CODE }), () =>
    notificationService.saveType({ code: x.N_TYPE_CODE, user: user(), action: ACTION_CODE.DELETE })
  );
};
const onToggleCode = (c: NotificationCodeModel) => {
  if (isGeneral(c)) return;
  confirmThen(t(on(c.NOTI_STATUS) ? "confirmTurnOffGroupPush" : "confirmTurnOnNamed", { name: c.NOTI_NAME || c.NOTI_CODE }), () =>
    notificationService.saveCode({
      code: c.NOTI_CODE,
      name: c.NOTI_NAME,
      status: on(c.NOTI_STATUS) ? "U" : "A",
      channel: c.CHANNEL_ID ?? "",
      user: user(),
      action: ACTION_CODE.UPDATE,
    })
  );
};
const onDeleteCode = (c: NotificationCodeModel) => {
  if (codeDeleteBlocked(c)) return;
  confirmThen(t("confirmDeleteNamed", { name: c.NOTI_NAME || c.NOTI_CODE }), () =>
    notificationService.saveCode({ code: c.NOTI_CODE, user: user(), action: ACTION_CODE.DELETE })
  );
};
</script>

<style scoped>
.nm-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}
.nm-head__text {
  min-width: 0;
}
.nm-head__title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.nm-head__sub {
  max-width: 75ch;
  color: var(--color-text-subtle);
}
.nm-head__add {
  margin-left: auto;
}
.nm-head__btn-icon {
  color: inherit;
}
.nm-syslink {
  color: var(--color-text-strong);
  text-decoration: none;
}
.nm-syslink:hover {
  text-decoration: underline;
}
.nm-warn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
/* The warning yellow is too light for text: the icon carries it */
.nm-warn__icon {
  color: rgb(var(--v-theme-warning));
}

.nm-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--color-line);
}
.nm-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  margin-bottom: -1px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: none;
  color: var(--color-text-subtle);
  font-weight: 600;
  cursor: pointer;
}
.nm-tab:hover {
  color: var(--color-text-strong);
}
.nm-tab:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
  border-radius: 6px 6px 0 0;
}
.nm-tab--on {
  color: var(--color-primary-dark);
  border-bottom-color: var(--color-primary);
}
.nm-tab__count {
  min-width: 22px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface);
  font-size: var(--font-size-small);
  font-weight: 400;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
}

.nm-table {
  border: 1px solid var(--color-line);
  overflow: hidden;
}
.nm-table__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--color-line);
}
.nm-table__search {
  flex: 1 1 260px;
  max-width: 360px;
}
.nm-table__search-icon {
  color: var(--color-text-subtle);
}
.nm-table__filter {
  flex: 0 1 200px;
  min-width: 150px;
}

/* Quiet table: overrides the global .v-table styles in vuetify.css */
.nm-table__grid {
  color: var(--color-text-strong) !important;
  font-size: var(--font-size-root) !important;
}
.nm-table__grid :deep(thead) {
  background-color: transparent !important;
}
.nm-table__grid :deep(thead th) {
  background-color: var(--color-surface-page) !important;
  color: var(--color-text-subtle) !important;
  font-size: var(--font-size-small);
  font-weight: 600 !important;
  border-bottom: 1px solid var(--color-line) !important;
  white-space: nowrap;
}
.nm-table__grid :deep(tbody tr) {
  background-color: transparent !important;
}
.nm-table__grid :deep(tbody tr:hover) {
  background-color: var(--color-surface-page) !important;
}
.nm-table__grid :deep(tbody td) {
  border-bottom: 1px solid var(--color-line) !important;
  height: 60px !important;
}
.nm-table__grid :deep(tbody tr:last-child td) {
  border-bottom: 0 !important;
}

.nm-type {
  display: flex;
  align-items: center;
  gap: 12px;
}
.nm-type__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.nm-type__name {
  font-weight: 600;
}
.nm-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.nm-code--after {
  margin-left: 8px;
}
.nm-color {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.nm-color__dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1px solid var(--color-line-strong);
}
.nm-num {
  font-variant-numeric: tabular-nums;
}
.nm-muted {
  color: var(--color-text-subtle);
}
.nm-link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-primary);
  cursor: pointer;
  white-space: nowrap;
}
.nm-link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.nm-link:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 2px;
}
.nm-fallback {
  margin-left: 6px;
  padding: 0 6px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface-page);
  font-size: 12px;
  font-weight: 400;
  color: var(--color-text-subtle);
}
.nm-status {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
  color: var(--color-primary-dark);
  font-size: var(--font-size-small);
  font-weight: 600;
  white-space: nowrap;
}
.nm-status--off {
  background: var(--color-surface-page);
  border: 1px solid var(--color-line);
  color: var(--color-text-subtle);
  font-weight: 400;
}

.nm-row-mobile td {
  padding-top: 10px !important;
  padding-bottom: 10px !important;
}
.nm-row-mobile__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  margin-top: 4px;
  font-size: var(--font-size-small);
}
.nm-row-mobile__action {
  width: 48px;
  vertical-align: top;
}

.nm-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 16px;
}
.nm-empty__icon {
  color: var(--color-line-strong);
  margin-bottom: 8px;
}
.nm-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}

@media (max-width: 599px) {
  .nm-head {
    flex-wrap: wrap;
  }
  .nm-head__title {
    font-size: 20px;
  }
  .nm-head__add {
    width: 100%;
    margin-left: 0;
  }
  .nm-table__toolbar {
    padding: 12px;
  }
  .nm-table__search {
    flex: 1 1 100%;
    max-width: none;
  }
  .nm-table__filter {
    flex: 1 1 calc(50% - 6px);
    min-width: 0;
  }
}
</style>
