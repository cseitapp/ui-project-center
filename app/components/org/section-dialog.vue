<template>
  <!-- Picks departments for the employee's access, grouped under their branch -->
  <org-pick-dialog v-model="open" v-model:query="query" :title="$t('addSection')" :count="selected?.length ?? 0" @save="emit('save')">
    <p v-if="groups.length == 0" class="pick-empty">{{ $t("NoData") }}</p>
    <template v-for="branch in groups" :key="branch.BRANCH_ID">
      <p class="pick-group">{{ label(branch.BR_NAME, branch.BR_NAME_EN) }}</p>
      <org-pick-item
        v-for="sec in branch.sections"
        :key="sec.SECTION_ID"
        v-model:selected="selected"
        :label="label(sec.SEC_NAME, sec.SEC_NAME_EN)"
        :value="sec.SECTION_ID"
        :added="props.isAssigned(sec.SECTION_ID)"
        sub
      />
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
      sections: (br.SECTION_LIST ?? []).filter(
        (sec: any) => matches(query.value, sec.SEC_NAME, sec.SEC_NAME_EN) || matches(query.value, br.BR_NAME, br.BR_NAME_EN)
      ),
    }))
    .filter((br) => br.sections.length > 0)
);
</script>
