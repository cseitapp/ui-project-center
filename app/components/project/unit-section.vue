<template>
  <!-- Units (branch / section / team) and single people that see this system on the home page -->
  <project-detail-section :title="$t('userUnits')" :hint="units.length ? $t('unitsHint') : ''">
    <template v-if="props.canEdit" #action>
      <v-btn variant="outlined" rounded="lg" class="text-none section-btn" @click="openDialog">
        <Icon name="material-symbols:add-rounded" size="1.2rem" class="mr-1" />
        {{ $t("addUnit") }}
      </v-btn>
    </template>

    <div v-if="units.length" class="units">
      <span v-for="u in units" :key="u.ID" class="unit">
        <span class="unit__level">{{ levelText(u.UNIT_TYPE) }}</span>
        <span class="unit__name">{{ nameOf(u) }}</span>
        <button
          v-if="props.canEdit"
          type="button"
          class="unit__remove"
          :aria-label="$t('removeUnit', { name: nameOf(u) })"
          @click="onRemove(u)"
        >
          <Icon name="material-symbols:close-rounded" size="1rem" />
        </button>
      </span>
    </div>
    <p v-else class="units-everyone">
      <Icon name="material-symbols:public" size="1.1rem" />
      {{ $t("unitsEveryone") }}
    </p>

    <v-dialog v-model="dialog" max-width="560">
      <v-card rounded="lg">
        <v-card-title class="unit-dialog__head">
          <span>{{ $t("addUnit") }}</span>
          <v-btn icon="" variant="text" size="small" :aria-label="$t('Cancel')" @click="dialog = false">
            <Icon name="material-symbols:close-rounded" size="1.25rem" />
          </v-btn>
        </v-card-title>
        <v-divider />
        <v-card-text>
          <p class="unit-dialog__label">{{ $t("unitLevel") }}</p>
          <v-btn-toggle
            v-model="level"
            mandatory
            divided
            variant="outlined"
            color="primary"
            rounded="lg"
            density="comfortable"
            class="mb-5"
          >
            <v-btn v-for="l in LEVELS" :key="l" :value="l" class="text-none">{{ levelText(l) }}</v-btn>
          </v-btn-toggle>
          <v-autocomplete
            v-model="picked"
            :items="options"
            item-title="title"
            item-value="value"
            :label="level == 'USER' ? $t('employee') : $t('chooseUnits')"
            :filter-keys="['title', 'raw.subtitle']"
            :loading="loadingOptions"
            multiple
            chips
            closable-chips
            variant="outlined"
            density="comfortable"
            rounded="lg"
            color="primary"
            hide-details
          >
            <template #item="{ props: itemProps, item }: any">
              <v-list-item v-bind="itemProps" :subtitle="item.raw.subtitle" />
            </template>
          </v-autocomplete>
        </v-card-text>
        <v-divider />
        <v-card-actions class="px-4 py-3">
          <v-spacer />
          <v-btn variant="text" rounded="lg" @click="dialog = false">{{ $t("Cancel") }}</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            rounded="lg"
            :disabled="!picked.length"
            :loading="saving"
            @click="onSave"
          >
            {{ $t("Save") }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </project-detail-section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

type Level = "BRANCH" | "SECTION" | "TEAM" | "USER";
const LEVELS: Level[] = ["BRANCH", "SECTION", "TEAM", "USER"];

const props = defineProps<{ projectId: string; canEdit: boolean }>();
const emit = defineEmits<{ count: [n: number] }>();

const nuxtApp: any = useNuxtApp();
const { t, locale } = useI18n();
const projectStore = useProjectStore();
const orgStore = useOrgStore();
const utilStore = useUtilStore();
const employeeStore = useEmployeeStore();

const units = computed(() => projectStore.getProjectUnit);
const LEVEL_KEYS: Record<string, string> = {
  BRANCH: "unitBranch",
  SECTION: "unitSection",
  TEAM: "unitTeam",
  USER: "unitUser",
};
const levelText = (l: string) => t(LEVEL_KEYS[l] ?? "unitTeam");
const nameOf = (u: ProjectUnitModel) =>
  (locale.value == "en" ? u.UNIT_NAME_EN || u.UNIT_NAME : u.UNIT_NAME) || u.UNIT_ID;

const load = async () => {
  if (!props.projectId) return;
  await projectStore.acGetProjectUnit({ project_id: props.projectId });
};
watch(() => props.projectId, load, { immediate: true });
watch(() => units.value.length, (n) => emit("count", n), { immediate: true });

// The dialog: pick a level, then any number of units of that level
const dialog = ref(false);
const level = ref<Level>("SECTION");
const picked = ref<string[]>([]);
const saving = ref(false);
const loadingOptions = ref(false);
let orgLoaded = false;

const openDialog = async () => {
  picked.value = [];
  dialog.value = true;
  if (orgLoaded) return;
  loadingOptions.value = true;
  await Promise.all([
    orgStore.acGetBranchList({ branch_code: "" }),
    orgStore.acGetSectionList({ branch_code: "", section_id: "" }),
    orgStore.acGetTeamList({ section_id: "", team_id: "" }),
    employeeStore.getEmployeeList.length ? null : employeeStore.acGetEmployeeList({}),
  ]);
  loadingOptions.value = false;
  orgLoaded = true;
};
watch(level, () => (picked.value = []));

const en = computed(() => locale.value == "en");
const options = computed(() => {
  const taken = new Set(
    units.value.filter((u) => u.UNIT_TYPE == level.value).map((u) => String(u.UNIT_ID).toUpperCase())
  );
  const sections = orgStore.getSectionList as any[];
  const sectionName = (id: any) => {
    const s = sections.find((x) => String(x.SEC_ID ?? x.SECTION_ID) == String(id));
    return s ? (en.value ? s.SEC_NAME_EN || s.SEC_NAME : s.SEC_NAME) : "";
  };
  let rows: { value: string; title: string; subtitle?: string }[] = [];
  if (level.value == "BRANCH") {
    rows = (orgStore.getBranchList as any[]).map((b) => ({
      value: String(b.BR_ID),
      title: en.value ? b.BR_NAME_EN || b.BR_NAME : b.BR_NAME,
      subtitle: b.BR_CODE,
    }));
  } else if (level.value == "SECTION") {
    rows = sections.map((s) => ({
      value: String(s.SEC_ID ?? s.SECTION_ID),
      title: en.value ? s.SEC_NAME_EN || s.SEC_NAME : s.SEC_NAME,
    }));
  } else if (level.value == "USER") {
    // Saved in upper case, as GET_MY_PROJECTS compares them
    rows = employeeStore.getEmployeeList.map((e) => ({
      value: String(e.USER_NAME ?? "").toUpperCase(),
      title: (en.value ? e.FULL_NAME_EN || e.FULL_NAME_LA : e.FULL_NAME_LA) || e.USER_NAME,
      subtitle: [e.USER_NAME, e.TEAM_NAME].filter(Boolean).join(" · "),
    }));
  } else {
    rows = (orgStore.getTeamList as any[]).map((tm) => ({
      value: String(tm.TEAM_ID),
      title: tm.TEAM_NAME,
      subtitle: sectionName(tm.SECTION_ID),
    }));
  }
  return rows.filter((r) => r.value && !taken.has(r.value.toUpperCase()));
});

const onSave = async () => {
  saving.value = true;
  const failed: string[] = [];
  for (const id of picked.value) {
    const result: ResponseModel = await projectStore.acInsertProjectUnit({
      project_id: props.projectId,
      unit_type: level.value,
      unit_id: id,
      user: useLoginStore().loginUser?.USER_NAME,
      action: utilStore.getActnoCode.INSERT,
    });
    if (result.ERROR_CODE != "00") failed.push(result.ERROR_CODE + ": " + result.ERROR_DESC);
  }
  saving.value = false;
  await load();
  if (failed.length) nuxtApp.$openAlert("E", failed.join("\n"));
  else dialog.value = false;
};

const onRemove = (u: ProjectUnitModel) => {
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      const result: ResponseModel = await projectStore.acInsertProjectUnit({
        id: u.ID,
        project_id: u.PRO_ID,
        action: utilStore.getActnoCode.DELETE,
      });
      if (result.ERROR_CODE == "00") await load();
      else nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    })
    .catch(() => {});
};
</script>

<style scoped>
/* Neutral like "Open system": Edit stays the only filled blue button */
.section-btn {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.units {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 16px 18px;
}
.unit {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 6px 0 10px;
  border: 1px solid var(--color-line-strong);
  border-radius: 8px;
  background: var(--color-surface);
}
.unit__level {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.unit__name {
  color: var(--color-text-strong);
}
.unit__remove {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  color: var(--color-text-subtle);
}
.unit__remove:hover {
  background: var(--color-surface-page);
  color: rgb(var(--v-theme-error));
}
.unit__remove:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 1px;
}
.units-everyone {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 20px 18px;
  color: var(--color-text-subtle);
}
.unit-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 16px;
  font-weight: 700;
}
.unit-dialog__label {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
  margin: 8px 0 6px;
}
</style>
