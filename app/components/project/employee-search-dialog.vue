<template>
  <!-- Finds employees by place, position or ID; shows each one's role in the project -->
  <v-dialog v-model="open" max-width="1120" scrollable>
    <v-card rounded="lg">
      <v-card-title class="search-dialog__head">
        <span>{{ $t("searchEmployee") }}</span>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Cancel')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </v-card-title>
      <v-divider />

      <form class="search-dialog__filters" @submit.prevent="onLoadEmployee">
        <v-select
          v-model="branchSelected"
          :items="orgStore.getOrgList"
          :item-title="(o: any) => (en ? o.BR_NAME_EN || o.BR_NAME : o.BR_NAME)"
          :label="$t('branch')"
          return-object
          clearable
          v-bind="FIELD"
          @update:model-value="
            sectionSelected = null;
            teamSelected = null;
          "
        />
        <v-select
          v-model="sectionSelected"
          :items="branchSelected?.SECTION_LIST ?? []"
          :item-title="(o: any) => (en ? o.SEC_NAME_EN || o.SEC_NAME : o.SEC_NAME)"
          :label="$t('section')"
          :disabled="!branchSelected"
          return-object
          clearable
          v-bind="FIELD"
          @update:model-value="teamSelected = null"
        />
        <v-select
          v-model="teamSelected"
          :items="sectionSelected?.TEAM_LIST ?? []"
          item-title="TEAM_NAME"
          :label="$t('team')"
          :disabled="!sectionSelected"
          return-object
          clearable
          v-bind="FIELD"
        />
        <v-autocomplete
          v-model="positionSelected"
          :items="orgStore.getPositionList"
          :item-title="(o: any) => (en ? o.POS_NAME_EN || o.POS_NAME : o.POS_NAME)"
          :label="$t('position')"
          return-object
          clearable
          v-bind="FIELD"
        />
        <v-text-field
          v-model.trim="txtSearchUserName"
          :label="$t('employeeId')"
          placeholder="CSE000, CSE001"
          clearable
          v-bind="FIELD"
        />
        <v-btn type="submit" color="primary" variant="flat" rounded="lg" height="40" class="text-none">
          <Icon name="material-symbols:search-rounded" size="1.2rem" class="search-dialog__btn-icon mr-1" />
          {{ $t("Search") }}
        </v-btn>
      </form>
      <v-divider />

      <v-card-text class="search-dialog__body">
        <div v-if="searched" class="search-dialog__result-bar">
          <span class="search-dialog__count">{{ $t("employeeCount", { n: employeeList.length }) }}</span>
          <v-text-field
            v-model="txtFilter"
            class="search-dialog__filter"
            :placeholder="$t('searchUserHint')"
            :aria-label="$t('Search')"
            variant="outlined"
            density="compact"
            rounded="lg"
            color="primary"
            hide-details
            clearable
          >
            <template #prepend-inner>
              <Icon name="material-symbols:search-rounded" size="1.2rem" class="search-dialog__muted" />
            </template>
          </v-text-field>
        </div>

        <v-data-table
          v-if="searched"
          class="search-dialog__grid"
          :headers="headers"
          :items="filteredList"
          :items-per-page="10"
          :items-per-page-text="$t('itemShowing')"
          item-value="USER_NAME"
          density="comfortable"
        >
          <template #item.FULL_NAME_LA="{ item }: any">
            <div class="emp-cell">
              <base-avatar :picture="item.PICTURE" size="36" />
              <div class="emp-cell__text">
                <span class="emp-cell__name">{{ nameOf(item) }}</span>
                <span class="emp-cell__code">{{ item.USER_NAME }}</span>
              </div>
            </div>
          </template>

          <template #item.POS_NAME="{ item }: any">
            <div class="two-line">
              <span>{{ (en ? item.POS_NAME_EN || item.POS_NAME : item.POS_NAME) || "—" }}</span>
              <span class="two-line__sub">{{ item.TEAM_NAME }}</span>
            </div>
          </template>

          <template #item.BR_NAME="{ item }: any">
            <div class="two-line">
              <span>{{ (en ? item.BR_NAME_EN || item.BR_NAME : item.BR_NAME) || "—" }}</span>
              <span class="two-line__sub">{{ en ? item.SEC_NAME_EN || item.SEC_NAME : item.SEC_NAME }}</span>
            </div>
          </template>

          <template #item.ROLE="{ item }: any">
            <button
              v-if="userRoleOf(item)"
              type="button"
              class="role-chip"
              :aria-label="$t('editRoleOf', { name: nameOf(item) })"
              @click="emit('edit', userRoleOf(item)!)"
            >
              {{ roleNameOf(userRoleOf(item)!) }}
            </button>
            <v-btn
              v-else
              variant="outlined"
              size="small"
              rounded="lg"
              class="text-none search-dialog__neutral"
              @click="emit('add', item)"
            >
              <Icon name="material-symbols:add-rounded" size="1.1rem" class="mr-1" />
              {{ $t("addRole") }}
            </v-btn>
          </template>

          <template #no-data>
            <p class="search-dialog__empty">{{ $t("noEmployeeFound") }}</p>
          </template>
        </v-data-table>

        <div v-else class="search-dialog__start">
          <Icon name="material-symbols:person-search-outline-rounded" size="2.5rem" class="search-dialog__start-icon" />
          <p>{{ $t("searchEmployeeStart") }}</p>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const open = defineModel<boolean>();
// The project's users, to show each employee's role
const props = defineProps<{ userRoles: UserRoleModel[] }>();
const emit = defineEmits<{ edit: [userRole: UserRoleModel]; add: [employee: EmployeeModel] }>();

const nuxtApp: any = useNuxtApp();
const { t, locale } = useI18n();
const { xs } = useDisplay();
const orgStore = useOrgStore();
const employeeStore = useEmployeeStore();

const FIELD = {
  variant: "outlined",
  density: "compact",
  rounded: "lg",
  color: "primary",
  hideDetails: true,
  class: "search-dialog__field",
} as const;

const branchSelected = ref<any>(null);
const sectionSelected = ref<any>(null);
const teamSelected = ref<any>(null);
const positionSelected = ref<any>(null);
const txtSearchUserName = ref("");
const txtFilter = ref("");
const employeeList = ref<EmployeeModel[]>([]);
const searched = ref(false);

const en = computed(() => locale.value == "en");
const nameOf = (e: EmployeeModel) => (en.value ? e.FULL_NAME_EN || e.FULL_NAME_LA : e.FULL_NAME_LA);
const roleNameOf = (u: UserRoleModel) => (en.value ? u.ROLE_NAME_EN || u.ROLE_NAME_LA : u.ROLE_NAME_LA);
const userRoleOf = (emp: EmployeeModel) =>
  props.userRoles.find((el) => el.USER_NAME.toLowerCase() == emp.USER_NAME.toLowerCase());

const headers = computed<any[]>(() =>
  xs.value
    ? [
        { title: t("employee"), key: "FULL_NAME_LA" },
        { title: t("role"), key: "ROLE", align: "end", sortable: false },
      ]
    : [
        { title: t("employee"), key: "FULL_NAME_LA", align: "start" },
        { title: t("position"), key: "POS_NAME", align: "start" },
        { title: t("branch"), key: "BR_NAME", align: "start" },
        { title: t("roleInSystem"), key: "ROLE", align: "end", sortable: false },
      ]
);

const filteredList = computed(() => {
  const q = (txtFilter.value ?? "").trim().toLowerCase();
  if (!q) return employeeList.value;
  return employeeList.value.filter((e) =>
    [e.USER_NAME, e.FULL_NAME_LA, e.FULL_NAME_EN].some((v) => (v ?? "").toLowerCase().includes(q))
  );
});

const onLoadEmployee = async () => {
  nuxtApp.$openLoading();
  await employeeStore.acGetEmployeeList({
    team_id: teamSelected.value?.TEAM_ID ?? "",
    section_id: sectionSelected.value?.SECTION_ID ?? "",
    branch_code: branchSelected.value?.BR_CODE ?? "",
    pos_id: positionSelected.value?.POS_ID ?? "",
    user: txtSearchUserName.value ?? "",
  });
  employeeList.value = employeeStore.getEmployeeList;
  txtFilter.value = "";
  searched.value = true;
  nuxtApp.$closeLoading();
};
</script>

<style scoped>
.search-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 16px;
  font-weight: 700;
}
.search-dialog__filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px 24px;
  background: var(--color-surface-page);
}
.search-dialog__filters :deep(.search-dialog__field) {
  flex: 1 1 170px;
  min-width: 150px;
  background: var(--color-surface);
}
.search-dialog__btn-icon {
  color: inherit;
}
.search-dialog__body {
  min-height: 360px;
  padding: 16px 24px !important;
}
.search-dialog__result-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.search-dialog__count {
  color: var(--color-text-subtle);
}
.search-dialog__filter {
  flex: 0 1 300px;
}
.search-dialog__muted {
  color: var(--color-text-subtle);
}
.search-dialog__neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}

/* Quiet table: overrides the global .v-table styles in vuetify.css */
.search-dialog__grid {
  border: 1px solid var(--color-line);
  border-radius: 8px;
  overflow: hidden;
  color: var(--color-text-strong) !important;
  font-size: var(--font-size-root) !important;
}
.search-dialog__grid :deep(thead) {
  background-color: transparent !important;
}
.search-dialog__grid :deep(thead th) {
  background-color: var(--color-surface-page) !important;
  color: var(--color-text-subtle) !important;
  font-size: var(--font-size-small);
  font-weight: 600 !important;
  border-bottom: 1px solid var(--color-line) !important;
  white-space: nowrap;
}
.search-dialog__grid :deep(tbody tr) {
  background-color: transparent !important;
}
.search-dialog__grid :deep(tbody td) {
  border-bottom: 1px solid var(--color-line) !important;
  height: 60px !important;
}
.search-dialog__grid :deep(.v-data-table-footer) {
  border-top: 0;
  color: var(--color-text-subtle);
  font-size: var(--font-size-small);
}

.emp-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.emp-cell__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.emp-cell__name {
  font-weight: 600;
}
.emp-cell__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.two-line {
  display: flex;
  flex-direction: column;
}
.two-line__sub {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.role-chip {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--color-line-strong);
  border-radius: 8px;
  background: var(--color-surface);
  color: var(--color-text-strong);
  white-space: nowrap;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.role-chip:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.role-chip:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.search-dialog__empty {
  padding: 32px 16px;
  text-align: center;
  color: var(--color-text-subtle);
}
.search-dialog__start {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 72px 16px;
  color: var(--color-text-subtle);
}
.search-dialog__start-icon {
  color: var(--color-line-strong);
}

@media (max-width: 599px) {
  .search-dialog__filters {
    padding: 12px 16px;
  }
  .search-dialog__filters :deep(.search-dialog__field) {
    flex: 1 1 calc(50% - 6px);
    min-width: 0;
  }
  .search-dialog__filters > .v-btn {
    flex: 1 1 100%;
  }
  .search-dialog__body {
    padding: 12px 16px !important;
  }
  .search-dialog__result-bar {
    flex-wrap: wrap;
  }
  .search-dialog__filter {
    flex: 1 1 100%;
  }
}
</style>
