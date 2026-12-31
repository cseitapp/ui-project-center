<template>
  <!-- Deletes a system: shows what it holds, needs its roles and menus gone first,
       then asks for the system code to be typed -->
  <v-dialog v-model="open" max-width="520" :fullscreen="phone">
    <v-card v-if="item" rounded="lg" class="dl">
      <header class="dl__head">
        <h2 class="dl__title">{{ $t("deleteSystemTitle", { name: nameOf(item) }) }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <v-card-text class="dl__body">
        <template v-if="stats">
          <p class="dl__label">{{ $t("systemHolds") }}</p>
          <dl class="dl__facts">
            <template v-for="f in facts" :key="f.key">
              <dt>{{ f.title }}</dt>
              <dd :class="{ 'dl__bad': f.blocks && f.n > 0 }">
                {{ f.n }}
                <nuxt-link v-if="f.blocks && f.n > 0" :to="f.to" class="dl__link">{{ $t("manage") }}</nuxt-link>
              </dd>
            </template>
          </dl>
        </template>
        <p v-else class="dl__muted">{{ $t("systemHoldsUnknown") }}</p>

        <p v-if="blockers.blocked" class="dl__warn" role="alert">
          <Icon name="material-symbols:block" size="1.15rem" />
          {{ $t("deleteSystemBlocked", { roles: blockers.roles, menus: blockers.menus }) }}
        </p>
        <template v-else>
          <p class="dl__hint">{{ $t("deleteSystemHint") }}</p>
          <v-text-field
            v-model.trim="typed"
            :label="$t('typeCodeToDelete', { code: item.PRO_ID })"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            color="error"
            hide-details
            autocomplete="off"
            class="mt-3"
            @keyup.enter="typedOk && onDelete()"
          />
        </template>
      </v-card-text>
      <footer class="dl__foot">
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="error" variant="flat" rounded="lg" class="text-none" :disabled="blockers.blocked || !typedOk" @click="onDelete">
          {{ $t("deleteSystem") }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const emit = defineEmits<{ deleted: [] }>();

const nuxtApp: any = useNuxtApp();
const { t, locale } = useI18n();
const { xs: phone } = useDisplay();
const projectStore = useProjectStore();
const loginStore = useLoginStore();

const open = ref(false);
const item = ref<ProjectListModel | null>(null);
const stats = ref<ProjectStatsModel | null>(null);
const typed = ref("");

const nameOf = (p: ProjectListModel) => (locale.value == "en" ? p.PRO_NAME_EN || p.PRO_NAME_LA : p.PRO_NAME_LA);
const blockers = computed(() => deleteBlockers(stats.value));
const typedOk = computed(() => !!item.value && typed.value.toUpperCase() == item.value.PRO_ID.toUpperCase());
const facts = computed(() => {
  const s = stats.value;
  const id = item.value?.PRO_ID;
  if (!s) return [];
  return [
    { key: "roles", title: t("systemRole"), n: s.ROLE_COUNT, blocks: true, to: "/project/role/" + id },
    { key: "menus", title: t("menuSettings"), n: s.MENU_COUNT, blocks: true, to: "/project/menu/" + id },
    { key: "users", title: t("usersColumn"), n: s.USER_COUNT, blocks: false, to: "" },
    { key: "sessions", title: t("activeSessions"), n: s.ACTIVE_SESSIONS, blocks: false, to: "" },
    { key: "deploys", title: t("deployInfo"), n: s.DEPLOY_COUNT, blocks: false, to: "" },
    { key: "managers", title: t("systemManagers"), n: s.MANAGER_COUNT, blocks: false, to: "" },
  ];
});

const show = (p: ProjectListModel, s: ProjectStatsModel | null) => {
  item.value = p;
  stats.value = s;
  typed.value = "";
  open.value = true;
};
defineExpose({ show });

const onDelete = async () => {
  if (!item.value || !typedOk.value || blockers.value.blocked) return;
  nuxtApp.$openLoading();
  const result: ResponseModel = await projectStore.acInsertProjectInfo({
    project_id: item.value.PRO_ID,
    user: loginStore.loginUser?.USER_NAME,
    action: ACTION_CODE.DELETE,
  });
  nuxtApp.$closeLoading();
  if (result.ERROR_CODE != "00") {
    nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    return;
  }
  open.value = false;
  nuxtApp.$openAlert("S", t("systemDeleted", { name: nameOf(item.value) })).then(() => emit("deleted"));
};
</script>

<style scoped>
.dl__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 8px 24px;
}
.dl__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.dl__body {
  padding: 4px 24px 8px !important;
}
.dl__label {
  margin-bottom: 8px;
  font-size: var(--font-size-small);
  font-weight: 600;
  color: var(--color-text-subtle);
}
.dl__facts {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 6px 16px;
  padding: 10px 12px;
  border: 1px solid var(--color-line);
  border-radius: 8px;
}
.dl__facts dt {
  color: var(--color-text-subtle);
}
.dl__facts dd {
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-strong);
}
.dl__bad {
  color: rgb(var(--v-theme-error)) !important;
  font-weight: 600;
}
.dl__link {
  margin-left: 8px;
  color: var(--color-primary);
  font-weight: 600;
}
.dl__muted,
.dl__hint {
  margin-top: 12px;
  color: var(--color-text-subtle);
}
.dl__warn {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 12px;
  padding: 10px 12px;
  border: 1px solid rgb(var(--v-theme-error), 0.4);
  border-radius: 8px;
  background: rgb(var(--v-theme-error), 0.06);
  color: rgb(var(--v-theme-error));
}
.dl__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px 16px;
}
</style>
