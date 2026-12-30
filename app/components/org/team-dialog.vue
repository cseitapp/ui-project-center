<template>
  <v-dialog v-model="open">
    <base-dialog-card
      :title="$t('addTeam')"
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

            <v-list-group
              v-for="section in branch.SECTION_LIST"
              :key="section.SECTION_ID"
              :value="branch.BRANCH_ID + '-' + section.SECTION_ID"
            >
              <template v-slot:activator="{ props: groupProps }">
                <v-list-item
                  prepend-icon="mdi-account-circle"
                  v-bind="groupProps"
                  :title="section.SEC_NAME"
                  :value="branch.BRANCH_ID + '-' + section.SECTION_ID"
                  color="primary"
                ></v-list-item>
              </template>

              <div class="pl-4">
                <div v-for="team in section.TEAM_LIST" :key="team.TEAM_ID">
                  <org-pick-item
                    v-model:selected="selected"
                    :label="team.TEAM_NAME"
                    :value="team.TEAM_ID"
                    :added="props.isAssigned(team.TEAM_ID)"
                  />
                </div>
              </div>
            </v-list-group>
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
