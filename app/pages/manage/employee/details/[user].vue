<template>
  <div class="empd-page">
    <nuxt-link to="/manage/employee" class="empd-back">
      <Icon name="material-symbols:arrow-back-rounded" size="1.1rem" />
      {{ $t("empMgrBack") }}
    </nuxt-link>

    <section v-if="person" class="empd-person">
      <base-avatar :picture="person.PICTURE" size="72" />
      <div class="empd-person__main">
        <div class="empd-person__names">
          <h1 class="empd-person__name">{{ nameOf(person) }}</h1>
          <span class="empd-person__code">{{ person.USER_NAME }}</span>
        </div>
        <p v-if="otherNameOf(person)" class="empd-person__other">{{ otherNameOf(person) }}</p>
        <dl class="empd-facts">
          <div v-for="fact in facts" :key="fact.label" class="empd-facts__item">
            <dt>{{ fact.label }}</dt>
            <dd>{{ fact.value || "—" }}</dd>
          </div>
        </dl>
      </div>
      <div class="empd-person__side">
        <v-btn variant="outlined" rounded="lg" class="text-none empd-neutral" @click="searchModal = true">
          <Icon name="material-symbols:person-search-outline-rounded" size="1.2rem" class="mr-1" />
          {{ $t("chooseAnotherPerson") }}
        </v-btn>
        <div class="empd-line" role="group" :aria-label="$t('reportingLine')">
          <span class="empd-line__label">{{ $t("reportingLine") }}</span>
          <div class="empd-line__buttons">
            <v-btn
              v-for="view in lineViews"
              :key="view.type"
              variant="outlined"
              size="small"
              rounded="lg"
              class="text-none empd-neutral"
              @click="viewOrganization(view)"
            >
              <Icon :name="view.icon" size="1.1rem" class="mr-1" />
              {{ view.label }}
            </v-btn>
          </div>
        </div>
      </div>
    </section>

    <h2 v-if="person" class="empd-section-title">{{ $t("accessOf") }}</h2>
    <div v-if="person" class="empd-grid">
      <org-scope-card :title="$t('assignedBranches')" icon="material-symbols:apartment-rounded" :count="branchGroup.length" @add="addNewBranchModal = true">
        <div v-for="br in branchGroup" :key="br.BRANCH_ID" class="scope-item">
          <div class="scope-item__text">
            <span>{{ label(br.BR_NAME, br.BR_NAME_EN) }}</span>
            <span v-if="br.BR_CODE" class="scope-item__code">{{ br.BR_CODE }}</span>
          </div>
          <org-remove-button :name="label(br.BR_NAME, br.BR_NAME_EN)" @click="onDeleteAssigned('BRANCH_ID', br.BRANCH_ID, label(br.BR_NAME, br.BR_NAME_EN))" />
        </div>
      </org-scope-card>

      <org-scope-card :title="$t('assignedSections')" icon="material-symbols:account-tree-outline-rounded" :count="countOf(sectionGroup, 'SECTION_LIST')" @add="addNewSectionModal = true">
        <template v-for="br in sectionGroup" :key="br.BRANCH_ID">
          <p class="scope-group">{{ brName(br) }}</p>
          <div v-for="sec in br.SECTION_LIST" :key="sec.SECTION_ID" class="scope-item scope-item--sub">
            <div class="scope-item__text">
              <span>{{ label(sec.SEC_NAME, sec.SEC_NAME_EN) }}</span>
            </div>
            <org-remove-button :name="label(sec.SEC_NAME, sec.SEC_NAME_EN)" @click="onDeleteAssigned('SECTION_ID', sec.SECTION_ID, label(sec.SEC_NAME, sec.SEC_NAME_EN))" />
          </div>
        </template>
      </org-scope-card>

      <org-scope-card :title="$t('assignedTeams')" icon="material-symbols:groups-outline-rounded" :count="teamCount" @add="addNewTeamModal = true">
        <template v-for="br in teamGroup" :key="br.BRANCH_ID">
          <template v-for="sec in br.SECTION_LIST" :key="sec.SECTION_ID">
            <p class="scope-group">{{ brName(br) }} · {{ label(sec.SEC_NAME, sec.SEC_NAME_EN) }}</p>
            <div v-for="team in sec.TEAM_LIST" :key="team.TEAM_ID" class="scope-item scope-item--sub">
              <div class="scope-item__text">
                <span>{{ team.TEAM_NAME }}</span>
              </div>
              <org-remove-button :name="team.TEAM_NAME" @click="onDeleteAssigned('TEAM_ID', team.TEAM_ID, team.TEAM_NAME)" />
            </div>
          </template>
        </template>
      </org-scope-card>

      <org-scope-card :title="$t('assignedPositions')" icon="material-symbols:work-outline-rounded" :count="positionGroup.length" @add="onOpenAddNewPositionModal">
        <div v-for="pos in positionGroup" :key="pos.POS_ID" class="scope-item">
          <div class="scope-item__text">
            <span>{{ label(pos.POS_NAME, pos.POS_NAME_EN) }}</span>
            <span v-if="pos.POS_NAME_EN && !en" class="scope-item__sub">{{ pos.POS_NAME_EN }}</span>
          </div>
          <org-remove-button :name="label(pos.POS_NAME, pos.POS_NAME_EN)" @click="onDeleteAssigned('POS_ID', pos.POS_ID, label(pos.POS_NAME, pos.POS_NAME_EN))" />
        </div>
      </org-scope-card>

      <org-scope-card :title="$t('managedEmployees')" icon="material-symbols:badge-outline-rounded" :count="employeeGroup.length" @add="addNewEmployeeModal = true">
        <div v-for="emp in employeeGroup" :key="emp.USER_NAME" class="scope-item">
          <base-avatar :picture="emp.PICTURE" size="32" />
          <div class="scope-item__text">
            <span>{{ nameOf(emp) }}</span>
            <span class="scope-item__sub">
              <span class="scope-item__code">{{ emp.USER_NAME }}</span>
              <template v-for="part in [en ? (emp as any).POS_NAME_EN || emp.POS_NAME : emp.POS_NAME, emp.TEAM_NAME].filter(Boolean)" :key="part"> · {{ part }}</template>
            </span>
          </div>
          <org-remove-button :name="nameOf(emp)" @click="onDeleteAssigned('SP_USER', emp.USER_NAME, nameOf(emp))" />
        </div>
      </org-scope-card>
    </div>
  </div>

  <org-search-employee-dialog v-model="searchModal" :title="$t('chooseAnotherPerson')" @select="onSelectEmployeeSearch" />
  <org-search-employee-dialog
    v-model="addNewEmployeeModal"
    mode="pick"
    :title="$t('pickManagedEmployees')"
    :marked="employeeGroup.map((e) => e.USER_NAME)"
    @select="(emp) => onInsertSelected('spacial_user', [emp.USER_NAME])"
  />
  <org-position-dialog
    v-model="addNewPositionModal"
    v-model:selected="addNewPositionSelected"
    :positions="addNewPositionList"
    :assigned="positionGroup"
    @save="onInsertSelected('pos_id', addNewPositionSelected)"
  />
  <org-team-dialog
    v-model="addNewTeamModal"
    v-model:selected="addNewTeamSelected"
    :org-list="orgList"
    :is-assigned="(id) => isAssignedHere('TEAM_ID', id)"
    @save="onInsertSelected('team_id', addNewTeamSelected)"
  />
  <org-section-dialog
    v-model="addNewSectionModal"
    v-model:selected="addNewSectionSelected"
    :org-list="orgList"
    :is-assigned="(id) => isAssignedHere('SECTION_ID', id)"
    @save="onInsertSelected('section_id', addNewSectionSelected)"
  />
  <org-branch-dialog
    v-model="addNewBranchModal"
    v-model:selected="addNewBranchSelected"
    :org-list="orgList"
    :is-assigned="(id) => isAssignedHere('BRANCH_ID', id)"
    @save="onInsertSelected('branch_id', addNewBranchSelected)"
  />
  <org-structure-dialog v-model="orgEmployeeModal" :employees="orgEmployeeList" :current="person?.USER_NAME" :subtitle="lineSubtitle" />
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

definePageMeta({
  layout: "custom",
  middleware: ["auth", "menu"],
  menuPath: "/manage/employee",
});

const nuxtApp: any = useNuxtApp();
const route: any = useRoute();
const router = useRouter();
const { t, locale } = useI18n();

const loginStore = useLoginStore();
const orgStore = useOrgStore();
const employeeStore = useEmployeeStore();

const { label } = useOrgPick();
const en = computed(() => locale.value == "en");
const nameOf = (e: EmployeeModel) => (en.value ? e.FULL_NAME_EN || e.FULL_NAME_LA : e.FULL_NAME_LA);
const otherNameOf = (e: EmployeeModel) => (en.value ? e.FULL_NAME_LA : e.FULL_NAME_EN);
// Group headings carry only the Lao branch name, so take the English one from the tree
const brName = (br: any) => {
  const found = orgList.value.find((o: any) => o.BRANCH_ID == br.BRANCH_ID);
  return label(found?.BR_NAME ?? br.BR_NAME, found?.BR_NAME_EN);
};

const person = ref<EmployeeModel>();
const branchGroup = ref<any[]>([]);
const sectionGroup = ref<any[]>([]);
const teamGroup = ref<any[]>([]);
const positionGroup = ref<PositionModel[]>([]);
const employeeGroup = ref<EmployeeModel[]>([]);
const orgList = ref<any>([]);

const facts = computed(() => {
  const p: any = person.value ?? {};
  return [
    { label: t("positionLevel"), value: en.value ? p.POS_NAME_EN || p.POS_NAME : p.POS_NAME },
    { label: t("position"), value: p.POS_DESC },
    { label: t("team"), value: p.TEAM_NAME },
    { label: t("section"), value: en.value ? p.SEC_NAME_EN || p.SEC_NAME : p.SEC_NAME },
    { label: t("branch"), value: en.value ? p.BR_NAME_EN || p.BR_NAME : p.BR_NAME },
  ];
});
const countOf = (groups: any[], key: string) => groups.reduce((n, g) => n + (g[key]?.length ?? 0), 0);
const teamCount = computed(() => teamGroup.value.reduce((n, br) => n + countOf(br.SECTION_LIST, "TEAM_LIST"), 0));

// Dialogs, and what is ticked in each pick dialog
const searchModal = ref(false);
const addNewPositionModal = ref(false);
const addNewEmployeeModal = ref(false);
const addNewTeamModal = ref(false);
const addNewSectionModal = ref(false);
const addNewBranchModal = ref(false);
const orgEmployeeModal = ref(false);

const addNewPositionSelected = ref<any[]>([]);
const addNewTeamSelected = ref<any[]>([]);
const addNewSectionSelected = ref<any[]>([]);
const addNewBranchSelected = ref<any[]>([]);

const addNewPositionList = ref<PositionModel[]>([]);
const orgEmployeeList = ref<EmployeeModel[]>([]);
const lineSubtitle = ref("");

const lineViews = computed(() => [
  { type: "ALL", label: t("lineWhole"), title: t("viewWholeLine"), icon: "material-symbols:account-tree-outline-rounded" },
  { type: "UPPER", label: t("lineUpper"), title: t("viewUpperLine"), icon: "material-symbols:arrow-upward-rounded" },
  { type: "DOWN", label: t("lineLower"), title: t("viewLowerLine"), icon: "material-symbols:arrow-downward-rounded" },
]);

onMounted(async () => {
  await orgStore.acGetOrganizationList({});
  orgList.value = orgStore.getOrgList;
  await onLoadOrgManagementDetail(route.params.user);
});
// Choosing another person keeps this page, so load when the ID in the URL changes
watch(
  () => route.params.user,
  (user, before) => {
    if (user && user != before) onLoadOrgManagementDetail(user);
  }
);

const onLoadOrgManagementDetail = async (user: string | null) => {
  nuxtApp.$openLoading();
  branchGroup.value = [];
  sectionGroup.value = [];
  teamGroup.value = [];
  positionGroup.value = [];
  employeeGroup.value = [];

  addNewPositionModal.value = false;
  addNewEmployeeModal.value = false;
  addNewTeamModal.value = false;
  addNewSectionModal.value = false;
  addNewBranchModal.value = false;

  addNewPositionSelected.value = [];
  addNewTeamSelected.value = [];
  addNewSectionSelected.value = [];
  addNewBranchSelected.value = [];

  await employeeStore.acGetEmployeeList({ user: user });
  const found = employeeStore.getEmployeeList;
  if (found.length <= 0) {
    nuxtApp.$closeLoading();
    nuxtApp.$openAlert("E", t("noEmployeeFound")).then(() => {
      router.replace("/manage/employee");
    });
    return;
  }
  person.value = found[0];

  await orgStore.acGetOrgManagementDetail({ user_name: user });
  const details = orgStore.getOrgManagementDetail;
  if (details.length <= 0) {
    nuxtApp.$closeLoading();
    return;
  }

  const ids = assignedIds(details);
  branchGroup.value = branchesOf(orgStore.getOrgList, ids.branchCodes);
  sectionGroup.value = sectionsOf(orgStore.getOrgList, ids.sectionIds);
  teamGroup.value = teamsOf(orgStore.getOrgList, ids.teamIds);

  if (ids.positionIds.length > 0) {
    await orgStore.acGetPositionList({ pos_id: ids.positionIds.toString() });
    positionGroup.value = orgStore.getPositionList;
  }
  if (ids.userNames.length > 0) {
    await employeeStore.acGetEmployeeList({ user: ids.userNames.toString() });
    employeeGroup.value = employeeStore.getEmployeeList;
  }
  nuxtApp.$closeLoading();
};

const isAssignedHere = (field: "BRANCH_ID" | "SECTION_ID" | "TEAM_ID", id: any) =>
  isAssigned(orgStore.getOrgManagementDetail, field, id);

const onSelectEmployeeSearch = (item: EmployeeModel) => {
  searchModal.value = false;
  router.replace("/manage/employee/details/" + item.USER_NAME);
};

const onOpenAddNewPositionModal = async () => {
  nuxtApp.$openLoading();
  await orgStore.acGetPositionList({});
  addNewPositionList.value = orgStore.getPositionList;
  nuxtApp.$closeLoading();
  addNewPositionModal.value = true;
};

// Gives the employee the selected positions, teams, sections, branches or employees
const onInsertSelected = async (
  field: "pos_id" | "team_id" | "section_id" | "branch_id" | "spacial_user",
  selected: any[]
) => {
  if (selected.length <= 0) {
    nuxtApp.$openAlert("W", t("PleaseSelectData"));
    return;
  }
  nuxtApp.$openLoading();
  const result: any = await orgStore.acInsertOrgManagementList(
    selected.map((id) => ({
      id: "",
      user_name: person.value?.USER_NAME,
      branch_id: "",
      section_id: "",
      team_id: "",
      pos_id: "",
      spacial_user: "",
      create_user: loginStore.loginUser?.USER_NAME,
      action: ACTION_CODE.INSERT,
      [field]: id,
    }))
  );
  nuxtApp.$closeLoading();
  // Reload after an error too: the items before it are saved, and sending them
  // again would only answer "Duplicate data"
  nuxtApp
    .$openAlert(result.ERROR_CODE == "00" ? "S" : "E", result.ERROR_CODE + ": " + result.ERROR_DESC)
    .then(async () => {
      await onLoadOrgManagementDetail(route.params.user);
    });
};

// Takes one position, team, section, branch or employee away from the employee
const onDeleteAssigned = (field: "BRANCH_ID" | "SECTION_ID" | "TEAM_ID" | "POS_ID" | "SP_USER", value: any, name: string) => {
  nuxtApp
    .$openAlert("Q", t("confirmRemoveScope", { name, person: person.value ? nameOf(person.value) : "" }))
    .then(async () => {
      const row = findAssignment(orgStore.getOrgManagementDetail, field, value, person.value?.USER_NAME);
      if (!row) {
        nuxtApp.$openAlert("E", t("NoData"));
        return;
      }
      nuxtApp.$openLoading();
      const result = await orgStore.acInsertOrgManagement({ id: row.ID, action: ACTION_CODE.DELETE });
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") {
        nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(async () => {
          await onLoadOrgManagementDetail(route.params.user);
        });
      } else {
        nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
      }
    })
    .catch(() => {});
};

const viewOrganization = async (view: { type: string; title: string }) => {
  nuxtApp.$openLoading();
  await orgStore.acGetOrgManagementGroup({ user_name: person.value?.USER_NAME, type: view.type });
  orgEmployeeList.value = orgStore.getOrgManagementGroup;
  lineSubtitle.value = view.title;
  orgEmployeeModal.value = true;
  nuxtApp.$closeLoading();
};
</script>

<style scoped>
.empd-back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
  color: var(--color-text-subtle);
  text-decoration: none;
}
.empd-back:hover {
  color: var(--color-primary);
}
.empd-back:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 4px;
}
.empd-neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}

.empd-person {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  padding: 20px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface);
}
.empd-person__main {
  flex: 1 1 auto;
  min-width: 0;
}
.empd-person__names {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 12px;
}
.empd-person__name {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.empd-person__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.empd-person__other {
  color: var(--color-text-subtle);
}
.empd-facts {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 12px 24px;
  margin-top: 16px;
}
.empd-facts__item dt {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.empd-facts__item dd {
  color: var(--color-text-strong);
}
.empd-person__side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 16px;
  flex: 0 0 auto;
}
.empd-line {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}
.empd-line__label {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.empd-line__buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.empd-section-title {
  margin: 28px 0 12px;
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.empd-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
  align-items: start;
}

@media (max-width: 959px) {
  .empd-person {
    flex-wrap: wrap;
  }
  .empd-person__side {
    flex: 1 1 100%;
    align-items: flex-start;
  }
  .empd-line {
    align-items: flex-start;
  }
  .empd-line__buttons {
    justify-content: flex-start;
  }
}
@media (max-width: 599px) {
  .empd-person {
    padding: 16px;
    gap: 12px;
  }
  .empd-person__name {
    font-size: 20px;
  }
  .empd-grid {
    grid-template-columns: 1fr;
  }
}
</style>
