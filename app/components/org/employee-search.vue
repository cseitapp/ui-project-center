<template>
  <!-- Employee ID box (several IDs separated by commas) and a search button -->
  <div class="w-100">
    <v-text-field
      v-model="text"
      color="text-secondary"
      variant="outlined"
      clearable
      density="comfortable"
      rounded="lg"
      :label="$t('UserName')"
      placeholder="CSE000,CSE000"
      @keyup.enter="emit('search')"
    ></v-text-field>
    <v-btn
      color="primary"
      variant="flat"
      rounded="lg"
      class="w-100"
      @click="emit('search')"
    >
      <Icon name="ic:sharp-search" class="text-white mr-1" />
      <span>{{ $t("Search") }}</span>
    </v-btn>
  </div>
</template>

<script setup lang="ts">
const text = defineModel<string>();
const emit = defineEmits(["search"]);
</script>
