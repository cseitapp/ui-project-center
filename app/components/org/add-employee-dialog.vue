<template>
  <!-- Finds employees to put under the selected employee's management -->
  <v-dialog v-model="open">
    <base-dialog-card
      :title="$t('pickManagedEmployees')"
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
            <div>
              <p v-if="isAdded(emp)" class="text-success">({{ $t("added") }})</p>
              <v-btn
                v-else
                variant="tonal"
                size="small"
                icon=""
                color="success"
                class="ma-1"
                @click="emit('add', emp.USER_NAME)"
              >
                <Icon name="mingcute:check-2-line" class="text-success" />
              </v-btn>
            </div>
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
const props = defineProps<{ assigned: EmployeeModel[] }>();
const emit = defineEmits<{ add: [userName: string] }>();

const employeeStore = useEmployeeStore();
const txtSearch = ref("");
const employees = ref<EmployeeModel[]>([]);

const isAdded = (emp: EmployeeModel) =>
  props.assigned.some(
    (el) => el.USER_NAME.toLowerCase() == emp.USER_NAME.toLowerCase()
  );

const onSearch = async () => {
  await employeeStore.acGetEmployeeList({ user: txtSearch.value });
  employees.value = employeeStore.getEmployeeList;
};
</script>
