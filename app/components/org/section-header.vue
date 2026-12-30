<template>
  <div class="py-1">
    <v-row class="ma-0" :align="'center'">
      <Icon name="material-symbols:info-outline-rounded" class="mr-1" />
      <span class="text-secondary">{{ props.title }}</span>
      <v-spacer></v-spacer>
      <v-btn
        variant="tonal"
        size="x-small"
        icon=""
        color="primary"
        class="ma-1"
        @click="emit('add')"
      >
        <Icon name="line-md:plus" class="text-primary" />
      </v-btn>
    </v-row>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ title: string }>();
const emit = defineEmits(["add"]);
</script>
