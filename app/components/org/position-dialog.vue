<template>
  <!-- Picks positions for the employee's access -->
  <org-pick-dialog v-model="open" v-model:query="query" :title="$t('addPosition')" :count="selected?.length ?? 0" @save="emit('save')">
    <p v-if="positions.length == 0" class="pick-empty">{{ $t("NoData") }}</p>
    <org-pick-item
      v-for="pos in positions"
      :key="pos.POS_ID"
      v-model:selected="selected"
      :label="label(pos.POS_NAME, pos.POS_NAME_EN)"
      :value="pos.POS_ID"
      :added="props.assigned.some((el) => el.POS_ID == pos.POS_ID)"
    />
  </org-pick-dialog>
</template>

<script setup lang="ts">
const open = defineModel<boolean>();
const selected = defineModel<any[]>("selected");
const props = defineProps<{ positions: PositionModel[]; assigned: PositionModel[] }>();
const emit = defineEmits(["save"]);

const { label, matches } = useOrgPick();
const query = ref("");
const positions = computed(() => props.positions.filter((pos) => matches(query.value, pos.POS_NAME, pos.POS_NAME_EN)));
</script>
