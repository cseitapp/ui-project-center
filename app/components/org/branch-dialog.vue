<template>
  <!-- Picks branches for the employee's access -->
  <org-pick-dialog v-model="open" v-model:query="query" :title="$t('addBranch')" :count="selected?.length ?? 0" @save="emit('save')">
    <p v-if="branches.length == 0" class="pick-empty">{{ $t("NoData") }}</p>
    <org-pick-item
      v-for="branch in branches"
      :key="branch.BRANCH_ID"
      v-model:selected="selected"
      :label="label(branch.BR_NAME, branch.BR_NAME_EN)"
      :value="branch.BRANCH_ID"
      :added="props.isAssigned(branch.BRANCH_ID)"
    />
  </org-pick-dialog>
</template>

<script setup lang="ts">
const open = defineModel<boolean>();
const selected = defineModel<any[]>("selected");
const props = defineProps<{ orgList: any[]; isAssigned: (id: any) => boolean }>();
const emit = defineEmits(["save"]);

const { label, matches } = useOrgPick();
const query = ref("");
const branches = computed(() => props.orgList.filter((br) => matches(query.value, br.BR_NAME, br.BR_NAME_EN)));
</script>
