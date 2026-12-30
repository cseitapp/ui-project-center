<template>
  <!-- The save button of a pick dialog, with how many items are picked -->
  <div class="w-100">
    <v-btn color="primary" variant="flat" rounded="lg" class="w-100">
      <Icon name="el:ok" class="text-white mr-1" />
      <span>{{ $t("OK") }} ({{ props.count }})</span>
    </v-btn>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ count: number }>();
</script>
