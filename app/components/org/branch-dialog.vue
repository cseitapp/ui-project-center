<template>
  <v-dialog v-model="open">
    <base-dialog-card
      title="ເພີ່ມບ່ອນເຮັດວຽກ"
      width="medium"
      flat
      max-height="75vh"
      @close="open = false"
    >
      <div v-if="props.orgList.length <= 0" class="text-center">
        <base-no-data></base-no-data>
      </div>
      <div v-else class="mb-4">
        <div class="pl-4">
          <div v-for="branch in props.orgList" :key="branch.BRANCH_ID">
            <org-pick-item
              v-model:selected="selected"
              :label="branch.BR_NAME"
              :value="branch.BRANCH_ID"
              :added="props.isAssigned(branch.BRANCH_ID)"
            />
          </div>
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
const props = defineProps<{ orgList: any[]; isAssigned: (id: any) => boolean }>();
const emit = defineEmits(["save"]);
</script>
