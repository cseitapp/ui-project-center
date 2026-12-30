<template>
  <v-dialog v-model="open">
    <base-dialog-card
      :title="$t('addSection')"
      width="medium"
      flat
      max-height="75vh"
      @close="open = false"
    >
      <div v-if="props.orgList.length <= 0" class="text-center">
        <base-no-data></base-no-data>
      </div>
      <div v-else class="mb-4">
        <v-list>
          <v-list-group
            v-for="branch in props.orgList"
            :value="branch.BRANCH_ID"
            :key="branch.BRANCH_ID"
            color="primary"
            :isOpen="true"
          >
            <template v-slot:activator="{ props: groupProps }">
              <v-list-item
                v-bind="groupProps"
                prepend-icon="mdi-account-circle"
                :title="branch.BR_NAME"
                color="primary"
              >
              </v-list-item>
            </template>

            <div class="pl-4">
              <div v-for="sec in branch.SECTION_LIST" :key="sec.SECTION_ID">
                <org-pick-item
                  v-model:selected="selected"
                  :label="sec.SEC_NAME"
                  :value="sec.SECTION_ID"
                  :added="props.isAssigned(sec.SECTION_ID)"
                />
              </div>
            </div>
          </v-list-group>
        </v-list>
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
