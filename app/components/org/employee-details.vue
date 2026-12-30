<template>
  <div>
    <p>
      <span class="text-secondary">{{ $t("positionLevel") }}:</span>
      {{ props.employee?.POS_NAME }}
    </p>
    <p>
      <span class="text-secondary">{{ $t("position") }}:</span>
      {{ props.employee?.POS_DESC }}
    </p>
    <p>
      <span class="text-secondary">{{ $t("team") }}:</span>
      {{ props.employee?.TEAM_NAME }}
    </p>
    <p>
      <span class="text-secondary">{{ $t("section") }}:</span>
      {{ props.employee?.SEC_NAME }}
    </p>
    <p>
      <span class="text-secondary">{{ $t("branch") }}:</span>
      {{ props.employee?.BR_NAME }}
    </p>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ employee?: EmployeeModel }>();
</script>
