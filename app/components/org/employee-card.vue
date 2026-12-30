<template>
  <!-- Picture, ID, names and place of one employee; the action slot sits beside the names -->
  <v-row class="ma-0" :align="'start'">
    <div class="mb-2">
      <div>
        <base-avatar :picture="props.employee?.PICTURE" size="80" class="mt-4" />
      </div>
      <div class="text-center pt-2">
        <p :class="'text-secondary'">
          <b>{{ props.employee?.USER_NAME }}</b>
        </p>
      </div>
    </div>
    <v-col class="py-0">
      <v-row class="ma-0" :align="'center'">
        <v-col class="px-2">
          <p>{{ props.employee?.FULL_NAME_LA }}</p>
          <p>{{ props.employee?.FULL_NAME_EN }}</p>
        </v-col>
        <slot name="action" />
      </v-row>
      <org-employee-details :employee="props.employee" />
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
const props = defineProps<{ employee?: EmployeeModel }>();
</script>
