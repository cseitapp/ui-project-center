<template>
  <!-- Picks sectors for the employee's access, grouped under their branch and department -->
  <org-pick-dialog v-model="open" v-model:query="query" :title="$t('addTeam')" :count="selected?.length ?? 0" @save="emit('save')">
    <p v-if="groups.length == 0" class="pick-empty">{{ $t("NoData") }}</p>
    <template v-for="branch in groups" :key="branch.BRANCH_ID">
      <p class="pick-group">{{ label(branch.BR_NAME, branch.BR_NAME_EN) }}</p>
      <template v-for="sec in branch.sections" :key="sec.SECTION_ID">
        <p class="pick-group pick-group--sub">{{ label(sec.SEC_NAME, sec.SEC_NAME_EN) }}</p>
        <org-pick-item
          v-for="team in sec.teams"
          :key="team.TEAM_ID"
          v-model:selected="selected"
          :label="team.TEAM_NAME"
          :value="team.TEAM_ID"
          :added="props.isAssigned(team.TEAM_ID)"
          sub
        />
      </template>
    </template>
  </org-pick-dialog>
</template>

<script setup lang="ts">
const open = defineModel<boolean>();
const selected = defineModel<any[]>("selected");
const props = defineProps<{ orgList: any[]; isAssigned: (id: any) => boolean }>();
const emit = defineEmits(["save"]);

const { label, matches } = useOrgPick();
const query = ref("");
const groups = computed(() =>
  props.orgList
    .map((br) => ({
      ...br,
      sections: (br.SECTION_LIST ?? [])
        .map((sec: any) => ({
          ...sec,
          teams: (sec.TEAM_LIST ?? []).filter(
            (team: any) => matches(query.value, team.TEAM_NAME) || matches(query.value, sec.SEC_NAME, sec.SEC_NAME_EN)
          ),
        }))
        .filter((sec: any) => sec.teams.length > 0),
    }))
    .filter((br) => br.sections.length > 0)
);
</script>
