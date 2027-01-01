<template>
  <div v-if="item" class="detail-page">
    <nuxt-link to="/project" class="detail-page__back">
      <Icon name="material-symbols:arrow-back-rounded" size="1.1rem" />
      {{ $t("backToList") }}
    </nuxt-link>

    <header class="detail-head">
      <span class="detail-head__icon">
        <Icon :name="item.PRO_ICON || 'gg:website'" size="1.6rem" />
      </span>
      <div class="detail-head__text">
        <div class="detail-head__title-row">
          <h1 class="detail-head__title">{{ primaryName }}</h1>
          <span class="detail-head__code">
            {{ item.PRO_ID }}
            <base-copy-button :text="item.PRO_ID" :label="$t('copySystemCode')" density="compact" class="no-print" />
          </span>
          <v-menu v-if="status && canEdit" location="bottom start">
            <template #activator="{ props: menuProps }">
              <button
                type="button"
                v-bind="menuProps"
                class="detail-head__status detail-head__status--btn"
                :aria-label="$t('changeStatus') + ': ' + status.TEXT"
              >
                <span class="detail-head__dot" :class="status.CLASS?.replace('text-', 'bg-')" />
                {{ status.TEXT }}
                <Icon name="material-symbols:expand-more-rounded" size="1rem" class="no-print" />
              </button>
            </template>
            <v-list density="compact" class="status-menu" :aria-label="$t('changeStatus')">
              <v-list-subheader>{{ $t("changeStatus") }}</v-list-subheader>
              <v-list-item
                v-for="s in projectStore.getProjectStatus"
                :key="s.CODE"
                :active="s.CODE == item.PRO_STATUS"
                :disabled="s.CODE == item.PRO_STATUS"
                @click="onChangeStatus(s)"
              >
                <template #prepend>
                  <span class="detail-head__dot mr-3" :class="s.CLASS?.replace('text-', 'bg-')" />
                </template>
                <v-list-item-title>{{ s.TEXT }}</v-list-item-title>
                <template #append>
                  <Icon v-if="s.CODE == item.PRO_STATUS" name="material-symbols:check-rounded" size="1.1rem" />
                </template>
              </v-list-item>
            </v-list>
          </v-menu>
          <span v-else-if="status" class="detail-head__status">
            <span class="detail-head__dot" :class="status.CLASS?.replace('text-', 'bg-')" />
            {{ status.TEXT }}
          </span>
        </div>
        <p class="detail-head__en">{{ secondaryName }}</p>
        <p class="detail-print-note">{{ printNote }}</p>
      </div>
      <div class="detail-head__actions">
        <v-btn
          v-if="canClose && !closed"
          variant="outlined"
          rounded="lg"
          height="40"
          class="text-none detail-head__open no-print"
          @click="closeDialog.show(item, stats?.ACTIVE_SESSIONS ?? null)"
        >
          <Icon name="material-symbols:lock-outline-rounded" size="1.1rem" class="mr-1" />
          {{ $t("closeSystem") }}
        </v-btn>
        <v-btn variant="outlined" rounded="lg" height="40" class="text-none detail-head__open" @click="onPrint">
          <Icon name="material-symbols:print-outline-rounded" size="1.1rem" class="mr-1" />
          {{ $t("print") }}
        </v-btn>
        <v-btn
          v-if="mainLink"
          :href="mainLink"
          target="_blank"
          rel="noopener"
          variant="outlined"
          rounded="lg"
          height="40"
          class="text-none detail-head__open"
        >
          {{ $t("openSystem") }}
          <Icon name="material-symbols:open-in-new-rounded" size="1.05rem" class="ml-1" />
        </v-btn>
        <v-btn
          v-if="canEdit"
          color="primary"
          variant="flat"
          rounded="lg"
          height="40"
          class="text-none"
          :to="'/project/addNew/' + item.PRO_ID"
        >
          <Icon name="material-symbols:edit-outline-rounded" size="1.1rem" class="detail-head__btn-icon mr-1" />
          {{ $t("edit") }}
        </v-btn>
      </div>
    </header>

    <!-- While closed, login answers with this reason (ADMIN and DEV of the system still get in) -->
    <section v-if="closed" class="closed-band" role="status" :aria-label="$t('systemIsClosed')">
      <Icon name="material-symbols:lock-outline-rounded" size="1.4rem" class="closed-band__icon" />
      <div class="closed-band__text">
        <p class="closed-band__title">
          {{ $t("systemIsClosed") }}
          <span class="closed-band__meta">{{ closedMeta }}</span>
        </p>
        <p class="closed-band__reason">{{ item.CLOSE_REASON }}</p>
        <p v-if="item.REOPEN_AT" class="closed-band__meta">{{ $t("expectedBackAt", { at: item.REOPEN_AT }) }}</p>
        <p class="closed-band__meta">{{ $t("closedWhoCanLogin") }}</p>
      </div>
      <div v-if="canClose" class="closed-band__actions no-print">
        <v-btn variant="text" rounded="lg" class="text-none" @click="closeDialog.show(item, null)">
          {{ $t("editCloseNotice") }}
        </v-btn>
        <v-btn variant="outlined" rounded="lg" class="text-none closed-band__open" @click="onReopen">
          <Icon name="material-symbols:lock-open-outline-rounded" size="1.1rem" class="mr-1" />
          {{ $t("reopenSystem") }}
        </v-btn>
      </div>
    </section>

    <div class="detail-body">
      <nav ref="tocEl" class="detail-toc" :aria-label="$t('onThisPage')">
        <p class="detail-toc__label">{{ $t("onThisPage") }}</p>
        <a
          v-for="s in sections"
          :key="s.id"
          :href="'#' + s.id"
          class="detail-toc__item"
          :class="{ 'detail-toc__item--on': current == s.id }"
          :aria-current="current == s.id ? 'location' : undefined"
          @click.prevent="goTo(s.id)"
        >
          <span>{{ s.title }}</span>
          <span v-if="s.count != null" class="detail-toc__count">{{ s.count }}</span>
        </a>
        <template v-if="canSetup">
          <p class="detail-toc__label detail-toc__label--gap">{{ $t("setup") }}</p>
          <nuxt-link
            v-for="l in setupLinks"
            :key="l.to"
            :to="l.to"
            class="detail-toc__item detail-toc__item--link"
          >
            <Icon :name="l.icon" size="1.1rem" class="detail-toc__icon" />
            <span>{{ l.title }}</span>
            <Icon name="material-symbols:chevron-right-rounded" size="1.1rem" class="ml-auto" />
          </nuxt-link>
        </template>
      </nav>

      <div class="detail-sections">
        <project-detail-section id="overview" :title="$t('overview')">
          <dl class="overview">
            <div class="overview__cell">
              <dt>{{ $t("type") }}</dt>
              <dd>
                <Icon v-if="type?.ICON" :name="type.ICON" class="overview__icon" />
                {{ type?.TEXT ?? "—" }}
              </dd>
            </div>
            <div class="overview__cell">
              <dt>{{ $t("systemGroup") }}</dt>
              <dd>{{ item.GROUP_NAME || "—" }}</dd>
            </div>
            <div class="overview__cell overview__cell--wide">
              <dt>{{ $t("mainLink") }}</dt>
              <dd>
                <a v-if="mainLink" :href="mainLink" target="_blank" rel="noopener" class="overview__link">
                  {{ mainLink }}
                </a>
                <base-copy-button v-if="mainLink" :text="mainLink" :label="$t('copyUrl')" class="no-print" />
                <span v-else>—</span>
              </dd>
            </div>
            <div class="overview__cell">
              <dt>{{ $t("createdAt") }}</dt>
              <dd>{{ createdText }}</dd>
            </div>
          </dl>
        </project-detail-section>

        <project-access-section
          v-if="canSetup"
          id="access"
          :project-id="item.PRO_ID"
          :stats="stats"
          @count="counts.access = $event"
        />

        <project-deploy-card
          id="deploy"
          :project-id="item.PRO_ID"
          :can-edit="canEdit"
          @count="counts.deploy = $event"
        />
        <project-manager-section
          id="people"
          :project-id="item.PRO_ID"
          :can-edit="canEdit"
          @count="counts.people = $event"
        />
        <project-unit-section
          id="units"
          :project-id="item.PRO_ID"
          :can-edit="canEdit"
          @count="counts.units = $event"
        />
        <project-passcode-section
          id="passcodes"
          :project-id="item.PRO_ID"
          :can-edit="canEdit"
          @count="counts.passcodes = $event"
        />
        <project-document-section
          id="documents"
          :project-id="item.PRO_ID"
          :can-edit="canEdit"
          @count="counts.documents = $event"
        />

        <project-push-section
          v-if="canSetup"
          id="push"
          :project-id="item.PRO_ID"
          @count="counts.push = $event"
        />

        <project-email-section
          v-if="canSetup"
          id="email"
          :project-id="item.PRO_ID"
          @count="counts.email = $event"
        />

        <project-activity-section
          v-if="canSetup"
          id="activity"
          class="no-print"
          :project-id="item.PRO_ID"
          @count="counts.activity = $event"
        />
        <!-- The API decides who sees it (ADMIN / DEV, or the people responsible for the system) -->
        <project-history-section
          id="history"
          class="no-print"
          :project-id="item.PRO_ID"
          @count="(counts.history = $event), (historyShown = true)"
        />

        <project-detail-section
          v-if="canDelete"
          id="delete"
          class="no-print"
          :title="$t('deleteSystem')"
          padded
        >
          <div class="danger">
            <p class="danger__text">{{ $t("deleteSystemHelp") }}</p>
            <v-btn
              variant="outlined"
              color="error"
              rounded="lg"
              height="40"
              class="text-none"
              @click="deleteDialog.show(item, stats)"
            >
              <Icon name="material-symbols:delete-outline-rounded" size="1.1rem" class="mr-1" />
              {{ $t("deleteSystem") }}
            </v-btn>
          </div>
        </project-detail-section>
      </div>
    </div>
    <project-delete-dialog ref="deleteDialog" @deleted="navigateTo('/project')" />
    <project-close-dialog ref="closeDialog" @saved="reloadItem" />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

definePageMeta({
  layout: "custom",
  middleware: ["auth", "menu"],
  menuPath: "/project",
});

const nuxtApp: any = useNuxtApp();
const route: any = useRoute();
const { t, locale } = useI18n();

const projectStore = useProjectStore();
const loginStore = useLoginStore();
const utilStore = useUtilStore();

const item = ref<ProjectListModel>();
const canEdit = computed(() => loginStore.isAdmin || loginStore.isDev);
// Settings of CSE Community itself stay with ADMIN
const canSetup = computed(
  () => loginStore.isAdmin || (loginStore.isDev && item.value?.PRO_ID != nuxtApp.$env.projectID)
);

// CSE Community cannot delete itself; the database also refuses while roles or menus remain
const canDelete = computed(() => canEdit.value && item.value?.PRO_ID != nuxtApp.$env.projectID);
const deleteDialog = ref();
const closeDialog = ref();
// Closing ends the system's sessions; CSE Community itself stays open (the API refuses it too)
const canClose = computed(() => canEdit.value && item.value?.PRO_ID != nuxtApp.$env.projectID);
const closed = computed(() => isClosed(item.value));
const closedMeta = computed(() =>
  [item.value?.CLOSED_AT, item.value?.CLOSED_BY].filter(Boolean).join(" · ")
);
// After closing or reopening: the closed fields and the session count changed
const reloadItem = async () => {
  await projectStore.acGetProjectList({ status: "", type: "" });
  item.value = projectStore.getProjectList.find((el) => el.PRO_ID == route.params.id) ?? item.value;
  loadStats();
};
const onReopen = () => {
  const p = item.value;
  if (!p) return;
  nuxtApp
    .$openAlert("Q", t("confirmReopenSystem", { name: primaryName.value }))
    .then(async () => {
      nuxtApp.$openLoading();
      const result: ResponseModel = await projectService.close({
        project_id: p.PRO_ID,
        close: "N",
        user: loginStore.loginUser?.USER_NAME,
      });
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE != "00") {
        nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
        return;
      }
      await reloadItem();
      nuxtApp.$openAlert("S", t("systemReopened"));
    })
    .catch(() => {});
};
// This system's row from /project/stats (admin/dev); null when not loaded
const stats = ref<ProjectStatsModel | null>(null);
const loadStats = async () => {
  if (!canEdit.value || !item.value) return;
  const result = (await projectService.stats().catch(() => null)) as ResponseModel | null;
  stats.value = (result ? dataOf<ProjectStatsModel>(result) : []).find((x) => x.PRO_ID == item.value?.PRO_ID) ?? null;
};
const createdText = computed(() => {
  const at = item.value?.CREATED_AT;
  if (!at) return "—";
  return item.value?.CREATED_BY ? `${at} · ${item.value.CREATED_BY}` : at;
});

// Saves the status alone: the other fields go back as they are
const onChangeStatus = (s: CodeAndTextModel) => {
  const p = item.value;
  if (!p || s.CODE == p.PRO_STATUS) return;
  nuxtApp
    .$openAlert("Q", t("confirmChangeStatus", { name: primaryName.value, status: s.TEXT }))
    .then(async () => {
      nuxtApp.$openLoading();
      const result: ResponseModel = await projectStore.acInsertProjectInfo({
        project_id: p.PRO_ID,
        name_la: p.PRO_NAME_LA,
        name_en: p.PRO_NAME_EN,
        status: s.CODE,
        type: p.PRO_TYPE,
        icon: p.PRO_ICON,
        group_id: p.GROUP_ID,
        user: loginStore.loginUser?.USER_NAME,
        action: ACTION_CODE.UPDATE,
      });
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE != "00") {
        nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
        return;
      }
      p.PRO_STATUS = s.CODE;
      nuxtApp.$openAlert("S", t("statusChanged", { status: s.TEXT }));
    })
    .catch(() => {});
};

const status = computed(() =>
  item.value ? utilStore.acGetCodetoText(projectStore.getProjectStatus, item.value.PRO_STATUS) : undefined
);
const type = computed(() =>
  item.value ? utilStore.acGetCodetoText(projectStore.getProjectType, item.value.PRO_TYPE) : undefined
);
// The name in the chosen language leads; the other one sits under it
const primaryName = computed(() =>
  locale.value == "en" ? item.value?.PRO_NAME_EN || item.value?.PRO_NAME_LA : item.value?.PRO_NAME_LA
);
const secondaryName = computed(() =>
  locale.value == "en" ? item.value?.PRO_NAME_LA : item.value?.PRO_NAME_EN
);
const mainLink = computed(() => {
  const url = item.value?.ADDRESS ?? "";
  return /^https?:\/\/\S+$/i.test(url) ? url : "";
});

const counts = reactive<Record<string, number | null>>({
  access: null,
  activity: null,
  history: null,
  deploy: null,
  people: null,
  units: null,
  passcodes: null,
  documents: null,
  push: null,
  email: null,
});
// Shown once the history section loaded (the API refuses those who may not see it)
const historyShown = ref(false);
// Access and activity read admin/dev-only APIs, so they show only to those who may set up the system
const sections = computed(() =>
  [
    { id: "overview", title: t("overview"), count: null, show: true },
    { id: "access", title: t("accessSummary"), count: counts.access, show: canSetup.value },
    { id: "deploy", title: t("deployInfo"), count: counts.deploy, show: true },
    { id: "people", title: t("responsiblePeople"), count: counts.people, show: true },
    { id: "units", title: t("userUnits"), count: counts.units, show: true },
    { id: "passcodes", title: t("passcodeTypesTitle"), count: counts.passcodes, show: true },
    { id: "documents", title: t("systemDocuments"), count: counts.documents, show: true },
    { id: "push", title: t("pushNotifications"), count: counts.push, show: canSetup.value },
    { id: "email", title: t("emailNotifications"), count: counts.email, show: canSetup.value },
    { id: "activity", title: t("recentActivity"), count: counts.activity, show: canSetup.value },
    { id: "history", title: t("changeHistory"), count: counts.history, show: historyShown.value },
  ].filter((s) => s.show)
);

// Printing: a one-line note says when and by whom; the print styles below hide the app around the page
const printNote = ref("");
const onPrint = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  const at = `${p(d.getDate())}-${p(d.getMonth() + 1)}-${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  printNote.value = t("printedAtBy", { at, user: loginStore.loginUser?.USER_NAME ?? "" });
  nextTick(() => window.print());
};
const setupLinks = computed(() => [
  { to: "/project/user/" + item.value?.PRO_ID, title: t("userSettings"), icon: "material-symbols:group-outline-rounded" },
  { to: "/project/role/" + item.value?.PRO_ID, title: t("systemRole"), icon: "material-symbols:shield-person-outline-rounded" },
  { to: "/project/menu/" + item.value?.PRO_ID, title: t("menuSettings"), icon: "material-symbols:menu-rounded" },
  { to: "/project/session/" + item.value?.PRO_ID, title: t("sessions"), icon: "material-symbols:devices-outline-rounded" },
  { to: "/project/history/" + item.value?.PRO_ID, title: t("changeHistory"), icon: "material-symbols:manage-history-rounded" },
]);

// The section list follows the scroll; a click scrolls to that section
const current = ref("overview");
const tocEl = ref<HTMLElement>();
const narrow = () => window.matchMedia("(max-width: 959px)").matches;
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// On phones the list is a sideways strip: keep the current item in view
watch(current, async () => {
  await nextTick();
  const toc = tocEl.value;
  const on = toc?.querySelector<HTMLElement>(".detail-toc__item--on");
  if (!toc || !on || toc.scrollWidth <= toc.clientWidth) return;
  toc.scrollTo({
    left: on.offsetLeft - (toc.clientWidth - on.offsetWidth) / 2,
    behavior: reduceMotion() ? "auto" : "smooth",
  });
});
// The current section is the last one whose top has passed under the app bar (and the strip
// on phones). At the bottom of the page it is the last section. After a click the clicked
// section stays current until the user scrolls by hand.
let pinned = "";
let frame = 0;
const pickSection = () => {
  frame = 0;
  if (pinned) return;
  const line = (narrow() ? 128 : 88) + 24;
  let id = sections.value[0]!.id;
  for (const s of sections.value) {
    const el = document.getElementById(s.id);
    if (el && el.getBoundingClientRect().top <= line) id = s.id;
  }
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atBottom) id = sections.value[sections.value.length - 1]!.id;
  current.value = id;
};
const onScroll = () => {
  if (!frame) frame = requestAnimationFrame(pickSection);
};
const unpin = () => (pinned = "");
const HAND_EVENTS = ["wheel", "touchmove", "keydown"] as const;
const goTo = (id: string) => {
  pinned = id;
  current.value = id;
  document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
  history.replaceState(history.state, "", "#" + id);
};

onMounted(async () => {
  nuxtApp.$openLoading();
  // Always the full list: the home page keeps only the systems the user may see
  await projectStore.acGetProjectList({ status: "", type: "" });
  nuxtApp.$closeLoading();
  item.value = projectStore.getProjectList.find((el) => el.PRO_ID == route.params.id);
  if (!item.value) {
    nuxtApp.$openAlert("E", nuxtApp.$t("noProjectInfo")).then(() => nuxtApp.$router.push("/project"));
    return;
  }
  loadStats();
  await nextTick();
  window.addEventListener("scroll", onScroll, { passive: true });
  for (const e of HAND_EVENTS) window.addEventListener(e, unpin, { passive: true });
  pickSection();
  const hash = route.hash?.slice(1);
  if (hash && document.getElementById(hash)) goTo(hash);
});
onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  for (const e of HAND_EVENTS) window.removeEventListener(e, unpin);
  if (frame) cancelAnimationFrame(frame);
});
</script>

<style>
/* Print: only the system summary. Limited to this page, since this block stays loaded after leaving it. */
.detail-print-note {
  display: none;
}
@media print {
  body:has(.detail-page) .v-navigation-drawer,
  body:has(.detail-page) .v-app-bar,
  body:has(.detail-page) header.v-toolbar,
  .detail-page .detail-page__back,
  .detail-page .detail-toc,
  .detail-page .detail-head__actions,
  .detail-page .no-print,
  .detail-page .detail-section__action,
  .detail-page .copy-btn,
  .detail-page .unit__remove,
  .detail-page .v-data-table-footer,
  .detail-page .v-btn {
    display: none !important;
  }
  body:has(.detail-page) .v-main {
    padding: 0 !important;
  }
  body:has(.detail-page),
  body:has(.detail-page) .v-application,
  body:has(.detail-page) .v-main {
    background: var(--color-surface) !important;
  }
  .detail-page .detail-body {
    display: block;
  }
  .detail-page .detail-sections {
    gap: 12px;
  }
  .detail-page .detail-section {
    break-inside: avoid;
    border-color: var(--color-line-strong) !important;
  }
  .detail-page .detail-print-note {
    display: block;
    margin-top: 4px;
    font-size: 12px;
    color: var(--color-text-subtle);
  }
}
</style>

<style scoped>
.detail-page__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  font-size: var(--font-size-root);
  color: var(--color-text-subtle);
  text-decoration: none;
}
.detail-page__back:hover {
  color: var(--color-primary);
}

.detail-head {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--color-line);
}
.detail-head__icon {
  display: grid;
  place-items: center;
  flex: 0 0 48px;
  height: 48px;
  border-radius: 10px;
  background: rgb(var(--v-theme-primary), 0.1);
  color: var(--color-primary);
}
.detail-head__text {
  min-width: 0;
}
.detail-head__title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 12px;
}
.detail-head__title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.detail-head__code {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  padding: 1px 7px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-surface);
  color: var(--color-text-strong);
}
.detail-head__status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  color: var(--color-text-strong);
}
/* Editors change the status here: a quiet control, outlined like the other neutral controls */
.detail-head__status--btn {
  height: 28px;
  padding: 0 6px 0 10px;
  border: 1px solid var(--color-line-strong);
  border-radius: 8px;
  background: var(--color-surface);
  cursor: pointer;
}
.detail-head__status--btn:hover {
  background: var(--color-surface-page);
}
.detail-head__status--btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
.detail-head__dot {
  display: inline-block;
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.closed-band {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin: 0 0 20px;
  padding: 14px 16px;
  border: 1px solid rgb(var(--v-theme-warning), 0.5);
  border-radius: 10px;
  background: rgb(var(--v-theme-warning), 0.08);
}
.closed-band__icon {
  flex: none;
  margin-top: 1px;
  color: rgb(var(--v-theme-warning));
}
.closed-band__text {
  flex: 1;
  min-width: 0;
}
.closed-band__title {
  font-weight: 600;
  color: var(--color-text-strong);
}
.closed-band__reason {
  margin: 4px 0 6px;
  max-width: 75ch;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: var(--color-text-strong);
}
.closed-band__meta {
  font-size: 13px;
  font-weight: 400;
  color: var(--color-text-subtle);
}
.closed-band__title .closed-band__meta {
  margin-left: 8px;
}
.closed-band__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.closed-band__open {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
  background: var(--color-surface);
}
@media (max-width: 599px) {
  .closed-band {
    flex-wrap: wrap;
  }
  .closed-band__actions {
    width: 100%;
    justify-content: flex-end;
  }
}
.danger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.danger__text {
  flex: 1 1 320px;
  max-width: 65ch;
  color: var(--color-text-subtle);
}
.detail-head__en {
  color: var(--color-text-subtle);
}
.detail-head__open {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.detail-head__btn-icon {
  color: inherit;
}
.detail-head__actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
  flex-shrink: 0;
}

.detail-body {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}
.detail-toc {
  position: sticky;
  top: 88px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.detail-toc__label {
  padding: 0 12px 6px;
  font-size: var(--font-size-small);
  font-weight: 600;
  color: var(--color-text-subtle);
}
.detail-toc__label--gap {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--color-line);
}
.detail-toc__item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 38px;
  padding: 0 12px;
  border-radius: 8px;
  color: var(--color-text-subtle);
  text-decoration: none;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.detail-toc__item:hover {
  background: var(--color-surface);
  color: var(--color-text-strong);
}
.detail-toc__item--on {
  background: var(--color-surface);
  color: var(--color-text-strong);
  font-weight: 600;
  box-shadow: inset 0 0 0 1px var(--color-line);
}
.detail-toc__item:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
.detail-toc__item--link {
  color: var(--color-text-strong);
}
.detail-toc__icon {
  color: var(--color-text-subtle);
}
.detail-toc__count {
  margin-left: auto;
  min-width: 22px;
  padding: 0 7px;
  border-radius: 10px;
  border: 1px solid var(--color-line);
  background: var(--color-surface-page);
  font-size: var(--font-size-small);
  font-weight: 400;
  text-align: center;
  color: var(--color-text-subtle);
}

.detail-sections {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.overview {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
}
.overview__cell {
  padding: 14px 18px;
  border-right: 1px solid var(--color-line);
  min-width: 0;
}
.overview__cell:last-child {
  border-right: 0;
}
.overview__cell--wide {
  grid-column: span 2;
}
.overview dt {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
  margin-bottom: 4px;
}
.overview dd {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text-strong);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.overview__icon {
  color: var(--color-text-subtle);
}
.overview__link {
  color: var(--color-primary);
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
}
.overview__link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 959px) {
  .detail-body {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  .detail-toc {
    top: 64px;
    z-index: 2;
    flex-direction: row;
    overflow-x: auto;
    margin: 0 -16px;
    padding: 8px 16px;
    background: var(--color-surface-page);
    border-bottom: 1px solid var(--color-line);
    scrollbar-width: none;
  }
  .detail-toc__label {
    display: none;
  }
  .detail-toc__item {
    flex-shrink: 0;
    white-space: nowrap;
  }
  .detail-toc__label--gap + .detail-toc__item {
    margin-left: 12px;
  }
  .overview {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .overview__cell {
    border-bottom: 1px solid var(--color-line);
  }
}
@media (max-width: 599px) {
  .detail-head {
    flex-wrap: wrap;
  }
  .detail-head__title {
    font-size: 20px;
  }
  .detail-head__actions {
    width: 100%;
    margin-left: 0;
  }
  .detail-head__actions > * {
    flex: 1;
  }
}
</style>
