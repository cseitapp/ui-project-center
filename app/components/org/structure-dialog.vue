<template>
  <!-- The employees in the selected employee's reporting line; the selected one is green -->
  <v-dialog v-model="open">
    <base-dialog-card
      :title="$t('orgStructureCount', { n: props.employees.length })"
      width="wide"
      flat
      max-height="85vh"
      body-class="app-bg"
      @close="open = false"
    >
      <div v-if="props.employees.length <= 0" class="text-center">
        <base-no-data></base-no-data>
      </div>
      <div v-else class="mb-4">
        <v-card
          v-for="emp in props.employees"
          rounded="lg"
          elevation="0"
          class="my-2"
          :color="
            emp.USER_NAME.toUpperCase() == props.current ? 'green-lighten-4' : ''
          "
        >
          <v-card-text>
            <v-row :align="'center'" justify="center">
              <base-avatar :picture="emp?.PICTURE" size="50" class="ma-2" />
              <v-col cols="12" md="3" class="text-center py-1">
                <p>{{ emp.FULL_NAME_LA }}</p>
                <p class="text-secondary">{{ emp.FULL_NAME_EN }}</p>
              </v-col>
              <v-col cols="12" md="3" class="text-center py-0">
                <p>{{ emp.POS_NAME }}</p>
                <p class="text-secondary">{{ emp.POS_DESC }}</p>
              </v-col>
              <v-col cols="12" md="3" class="text-center py-0">
                <p>{{ emp.TEAM_NAME }}</p>
                <p>{{ emp.SEC_NAME }}</p>
                <p>{{ emp.BR_NAME }}</p>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </div>
    </base-dialog-card>
  </v-dialog>
</template>

<script setup lang="ts">
const open = defineModel<boolean>();
const props = defineProps<{ employees: EmployeeModel[]; current?: string }>();
</script>
