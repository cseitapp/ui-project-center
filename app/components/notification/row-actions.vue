<template>
  <!-- Row menu for notification types and groups. Delete is offered only when nothing uses the row. -->
  <v-menu location="bottom end">
    <template #activator="{ props: menu }">
      <v-btn v-bind="menu" icon="" variant="text" size="small" :aria-label="$t('moreActions')">
        <Icon name="material-symbols:more-vert" size="1.25rem" />
      </v-btn>
    </template>
    <v-list density="compact" rounded="lg" min-width="230">
      <v-list-item @click="emit('edit')">
        <template #prepend><Icon name="material-symbols:edit-outline-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("edit") }}</v-list-item-title>
      </v-list-item>
      <v-list-item :disabled="props.toggleBlocked" @click="emit('toggle')">
        <template #prepend>
          <Icon :name="props.active ? 'material-symbols:toggle-off-outline' : 'material-symbols:toggle-on-outline'" class="mr-3" />
        </template>
        <v-list-item-title>{{ props.active ? $t("turnOff") : $t("turnOn") }}</v-list-item-title>
      </v-list-item>
      <v-divider class="my-1" />
      <v-list-item base-color="error" :disabled="!!props.deleteBlocked" @click="emit('delete')">
        <template #prepend><Icon name="material-symbols:delete-outline-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("Delete") }}</v-list-item-title>
        <v-list-item-subtitle v-if="props.deleteBlocked" class="nra-blocked">{{ props.deleteBlocked }}</v-list-item-subtitle>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
// deleteBlocked: why the row can't be deleted ("" when it can)
const props = defineProps<{ active: boolean; deleteBlocked: string; toggleBlocked?: boolean }>();
const emit = defineEmits<{ edit: []; toggle: []; delete: [] }>();
</script>

<style scoped>
.nra-blocked {
  white-space: normal;
  max-width: 220px;
}
</style>
