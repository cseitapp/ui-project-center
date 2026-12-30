<template>
  <!-- One item of a pick dialog: a checkbox, or "added" when it is already assigned -->
  <div v-if="props.added" class="pa-4">
    <p>
      {{ props.label }}
      <span class="ml-2 text-success">({{ $t("added") }})</span>
    </p>
  </div>
  <v-checkbox
    v-else
    v-model="selected"
    color="primary"
    :label="props.label"
    :value="props.value"
    hide-details
  ></v-checkbox>
</template>

<script setup lang="ts">
const selected = defineModel<any[]>("selected");
const props = defineProps<{ label: string; value: any; added: boolean }>();
</script>
