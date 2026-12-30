<template>
  <v-dialog v-model="open">
    <base-dialog-card
      :title="$t('addPosition')"
      width="medium"
      flat
      max-height="75vh"
      @close="open = false"
    >
      <div v-if="props.positions.length <= 0" class="text-center">
        <base-no-data></base-no-data>
      </div>
      <div v-else class="mb-4">
        <div v-for="pos in props.positions">
          <org-pick-item
            v-model:selected="selected"
            :label="pos.POS_NAME"
            :value="pos.POS_ID"
            :added="props.assigned.some((el) => el.POS_ID == pos.POS_ID)"
          />
        </div>
      </div>
      <template #actions>
        <org-ok-button :count="selected?.length ?? 0" @click="emit('save')" />
      </template>
    </base-dialog-card>
  </v-dialog>
</template>

<script setup lang="ts">
const open = defineModel<boolean>();
const selected = defineModel<any[]>("selected");
const props = defineProps<{ positions: PositionModel[]; assigned: PositionModel[] }>();
const emit = defineEmits(["save"]);
</script>
