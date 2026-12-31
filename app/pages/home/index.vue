<template>
  <v-container class="home">
    <!-- Greeting and search -->
    <div class="home__header rounded-xl pa-6 mb-4">
      <h1 class="text-white">
        {{ loginStore.user?.FULL_NAME_LA ? $t("helloName", { name: loginStore.user.FULL_NAME_LA }) : $t("greeting") }}
      </h1>
      <p class="text-white mb-4">{{ $t("welcome") }}</p>
      <v-text-field
        v-model="search"
        :placeholder="$t('searchSystemHint')"
        variant="solo"
        flat
        rounded="lg"
        density="comfortable"
        hide-details
        clearable
        class="home__search"
      >
        <template v-slot:prepend-inner>
          <Icon name="material-symbols:search-rounded" size="1.4rem" class="text-secondary" />
        </template>
      </v-text-field>
    </div>

    <!-- Branch managers and assistants: the way to the people they reset -->
    <NuxtLink v-if="isBranchManager" to="/branch/users" class="home-branch mb-4">
      <span class="home-branch__icon">
        <Icon name="material-symbols:location-away-outline-rounded" size="1.4rem" />
      </span>
      <span class="home-branch__text">
        <span class="home-branch__title">{{ $t("branchHomeTitle") }}</span>
        <span class="home-branch__sub">{{ $t("branchHomeHint") }}</span>
      </span>
      <span v-if="lockedHere" class="home-branch__locked">
        <Icon name="material-symbols:lock" size="0.95rem" />
        {{ $t("branchHomeLocked", { n: lockedHere }, lockedHere) }}
      </span>
      <Icon name="material-symbols:chevron-right-rounded" size="1.4rem" class="home-branch__go" />
    </NuxtLink>

    <!-- Group filter -->
    <v-chip-group v-model="groupFilter" selected-class="bg-primary" mandatory class="mb-2">
      <v-chip value="" variant="outlined" rounded="lg" filter>
        {{ $t("all") }} ({{ matched.length }})
      </v-chip>
      <v-chip
        v-for="group in groupsWithCount"
        :key="group.GROUP_ID"
        :value="group.GROUP_ID"
        variant="outlined"
        rounded="lg"
        filter
      >
        {{ group.GROUP_NAME }} ({{ group.count }})
      </v-chip>
    </v-chip-group>

    <!-- Systems, one section per group -->
    <section v-for="group in visibleGroups" :key="group.GROUP_ID" class="mb-6">
      <h3 class="home__group-title mb-3">{{ group.GROUP_NAME }}</h3>
      <v-row dense>
        <v-col v-for="pro in group.projects" :key="pro.PRO_ID" cols="6" sm="4" md="3" lg="2">
          <home-system-tile
            :project="pro"
            :status="statusOf(pro)"
            @open="goToProject"
            @info="showInfo"
          />
        </v-col>
      </v-row>
    </section>

    <div v-if="loaded && visibleGroups.length <= 0" class="text-center py-10">
      <base-no-data v-if="!search && !groupFilter"></base-no-data>
      <template v-else>
        <Icon name="material-symbols:search-off-rounded" size="3rem" class="text-secondary" />
        <p class="text-secondary mb-3">{{ $t("noSystemFound") }}</p>
        <v-btn variant="tonal" color="primary" rounded="lg" @click="clearFilter">
          {{ $t("clearSearch") }}
        </v-btn>
      </template>
    </div>

    <home-system-info-dialog
      v-model="infoOpen"
      :project="selected"
      :managers="selectedManagers"
      :type="selected && utilStore.acGetCodetoText(projectStore.getProjectType, selected.PRO_TYPE)"
      :status="selected && statusOf(selected)"
      @open="goToProject"
    />
  </v-container>
</template>

<script setup lang="ts">
definePageMeta({
  layout: "custom",
  middleware: ["auth", "menu"],
});

const nuxtApp: any = useNuxtApp();
const projectStore = useProjectStore();
const utilStore = useUtilStore();
const loginStore = useLoginStore();

const search = ref<string | null>("");
const groupFilter = ref<string | number>("");
const loaded = ref(false);

// Locked accounts are shown only for one system: with several, one count would mislead
const { isBranchManager } = useBranchManager();
const lockedHere = ref(0);
watch(
  isBranchManager,
  async (yes) => {
    if (!yes) return;
    try {
      const result: ResponseModel & { SYSTEMS?: BranchSystemModel[] } = await projectService.branchUsers({ project_id: "" });
      const rows = dataOf<BranchUserModel>(result);
      lockedHere.value = (result.SYSTEMS ?? []).length == 1 ? rows.filter((u) => u.IS_LOCK == 1).length : 0;
    } catch {
      lockedHere.value = 0;
    }
  },
  { immediate: true }
);
const infoOpen = ref(false);
const selected = ref<ProjectListModel>();

onMounted(async () => {
  nuxtApp.$openLoading();
  try {
    await projectStore.acGetProjectGroup({ status: "A" });
    await projectStore.acGetMyProjects({ type: "W" });
    await projectStore.acGetProjectManger({ status: "A", project_id: "" });
  } finally {
    loaded.value = true;
    nuxtApp.$closeLoading();
  }
});

// Systems that match the search text (name in either language, or id)
const matched = computed<ProjectListModel[]>(() => {
  const text = (search.value ?? "").trim().toLowerCase();
  const list: ProjectListModel[] = projectStore.getProjectList;
  if (!text) return list;
  return list.filter((pro) =>
    [pro.PRO_NAME_LA, pro.PRO_NAME_EN, pro.PRO_ID].some((value) =>
      String(value ?? "").toLowerCase().includes(text)
    )
  );
});

// Every group with its matching systems
const groupsWithCount = computed(() =>
  projectStore.getProjecGroup.map((group) => {
    const projects = matched.value.filter((pro) => pro.GROUP_ID == group.GROUP_ID);
    return { ...group, projects, count: projects.length };
  })
);

const visibleGroups = computed(() =>
  groupsWithCount.value.filter(
    (group) => group.count > 0 && (!groupFilter.value || group.GROUP_ID == groupFilter.value)
  )
);

const selectedManagers = computed<ProjectManagerModel[]>(() =>
  selected.value
    ? projectStore.getProjecManager.filter((item) => item.PRO_ID == selected.value?.PRO_ID)
    : []
);

function statusOf(pro: ProjectListModel) {
  return utilStore.acGetCodetoText(projectStore.getProjectStatus, pro.PRO_STATUS);
}

function showInfo(pro: ProjectListModel) {
  selected.value = pro;
  infoOpen.value = true;
}

function goToProject(pro: ProjectListModel) {
  if (pro.ADDRESS) {
    window.open(pro.ADDRESS, "_blank", "noopener");
  }
}

function clearFilter() {
  search.value = "";
  groupFilter.value = "";
}
</script>

<style scoped>
.home__header {
  background: var(--gradient-primary);
}
.home__search {
  max-width: 560px;
}
.home-branch {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: rgb(var(--v-theme-surface));
  color: var(--color-text-strong);
  text-decoration: none;
  transition: border-color 150ms ease-out, background-color 150ms ease-out;
}
.home-branch:hover {
  border-color: var(--color-line-strong);
  background: var(--color-surface-page);
}
.home-branch:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
.home-branch__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 8px;
  border: 1px solid var(--color-line);
  background: var(--color-surface-page);
  color: var(--color-primary);
}
.home-branch__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}
.home-branch__title {
  font-weight: 600;
}
.home-branch__sub {
  font-size: 13px;
  color: var(--color-text-subtle);
}
.home-branch__locked {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
  font-size: 13px;
  font-weight: 600;
  color: rgb(var(--v-theme-error));
  white-space: nowrap;
}
.home-branch__go {
  flex: none;
  color: var(--color-text-subtle);
}
.home__group-title {
  color: var(--color-title);
  border-left: 4px solid var(--color-primary);
  padding-left: 10px;
}
</style>
