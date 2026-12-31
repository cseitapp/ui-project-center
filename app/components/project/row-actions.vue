<template>
  <!-- Row menu on the project list: view, and edit/delete for admins -->
  <v-menu location="bottom end">
    <template #activator="{ props: menu }">
      <v-btn
        v-bind="menu"
        icon=""
        variant="text"
        size="small"
        :aria-label="$t('moreActions')"
        @click.stop
      >
        <Icon name="material-symbols:more-vert" size="1.25rem" />
      </v-btn>
    </template>
    <v-list density="compact" rounded="lg" min-width="180">
      <v-list-item @click="emit('view')">
        <template #prepend>
          <Icon name="material-symbols:visibility-outline-rounded" class="mr-3" />
        </template>
        <v-list-item-title>{{ $t("viewDetails") }}</v-list-item-title>
      </v-list-item>
      <template v-if="props.canEdit">
        <v-list-item @click="emit('edit')">
          <template #prepend>
            <Icon name="material-symbols:edit-outline-rounded" class="mr-3" />
          </template>
          <v-list-item-title>{{ $t("edit") }}</v-list-item-title>
        </v-list-item>
        <v-divider v-if="props.canDelete !== false" class="my-1" />
        <v-list-item v-if="props.canDelete !== false" base-color="error" @click="emit('delete')">
          <template #prepend>
            <Icon name="material-symbols:delete-outline-rounded" class="mr-3" />
          </template>
          <v-list-item-title>{{ $t("Delete") }}</v-list-item-title>
        </v-list-item>
      </template>
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
const props = defineProps<{ canEdit: boolean; canDelete?: boolean }>();
const emit = defineEmits<{ view: []; edit: []; delete: [] }>();
</script>
