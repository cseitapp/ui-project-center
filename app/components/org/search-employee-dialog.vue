<template>
  <!-- Finds employees by ID and opens the chosen one -->
  <v-dialog v-model="open">
    <base-dialog-card
      :title="$t('searchEmployee')"
      width="medium"
      flat
      max-height="75vh"
      @close="open = false"
    >
      <div v-if="employees.length <= 0" class="text-center">
        <base-no-data></base-no-data>
      </div>
      <div v-else class="mb-4">
        <org-employee-card v-for="emp in employees" :employee="emp">
          <template #action>
            <v-btn
              variant="tonal"
              size="small"
              icon=""
              color="success"
              class="ma-1"
              @click="emit('select', emp)"
            >
              <Icon name="mingcute:check-2-line" class="text-success" />
            </v-btn>
          </template>
        </org-employee-card>
      </div>
      <template #actions>
        <org-employee-search v-model="txtSearch" @search="onSearch" />
      </template>
    </base-dialog-card>
  </v-dialog>
</template>

<script setup lang="ts">
const open = defineModel<boolean>();
const emit = defineEmits<{ select: [employee: EmployeeModel] }>();

const nuxtApp: any = useNuxtApp();
const employeeStore = useEmployeeStore();
const txtSearch = ref("");
const employees = ref<EmployeeModel[]>([]);

const onSearch = async () => {
  nuxtApp.$openLoading();
  await employeeStore.acGetEmployeeList({ user: txtSearch.value });
  employees.value = employeeStore.getEmployeeList;
  nuxtApp.$closeLoading();
};
</script>
