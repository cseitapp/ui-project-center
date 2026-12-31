<template>
  <!-- The delete icon of one item on the employee details page, named for screen readers -->
  <v-btn icon="" variant="text" size="small" class="scope-item__remove" :aria-label="$t('removeItem', { name: props.name })" @click="emit('click')">
    <Icon name="material-symbols:delete-outline-rounded" size="1.2rem" />
  </v-btn>
</template>

<script setup lang="ts">
const props = defineProps<{ name: string }>();
const emit = defineEmits<{ click: [] }>();
</script>
