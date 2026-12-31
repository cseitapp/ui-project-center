<template>
  <!-- Row menu on the employee managers page -->
  <v-menu location="bottom end">
    <template #activator="{ props: menu }">
      <v-btn v-bind="menu" icon="" variant="text" size="small" :aria-label="$t('moreActions')" @click.stop>
        <Icon name="material-symbols:more-vert" size="1.25rem" />
      </v-btn>
    </template>
    <v-list density="compact" rounded="lg" min-width="230">
      <v-list-item @click="emit('open')">
        <template #prepend><Icon name="material-symbols:open-in-new-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("viewDetails") }}</v-list-item-title>
      </v-list-item>
      <v-divider class="my-1" />
      <v-list-item base-color="error" @click="emit('remove')">
        <template #prepend><Icon name="material-symbols:delete-outline-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("removeAllAccess") }}</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
const emit = defineEmits<{ open: []; remove: [] }>();
</script>
