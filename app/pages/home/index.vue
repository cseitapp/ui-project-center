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
const infoOpen = ref(false);
const selected = ref<ProjectListModel>();

onMounted(async () => {
  nuxtApp.$openLoading();
  try {
    await projectStore.acGetProjectGroup({ status: "A" });
    await projectStore.acGetProjectList({ status: "", type: "W" });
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
.home__group-title {
  color: var(--color-title);
  border-left: 4px solid var(--color-primary);
  padding-left: 10px;
}
</style>
