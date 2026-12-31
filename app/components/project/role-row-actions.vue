<template>
  <!-- Row menu on the system roles page: edit, copy, default, move users, order, delete -->
  <v-menu location="bottom end">
    <template #activator="{ props: menu }">
      <v-btn v-bind="menu" icon="" variant="text" size="small" :aria-label="$t('moreActions')">
        <Icon name="material-symbols:more-vert" size="1.25rem" />
      </v-btn>
    </template>
    <v-list density="compact" rounded="lg" min-width="220" max-width="300">
      <v-list-item @click="emit('edit')">
        <template #prepend>
          <Icon name="material-symbols:edit-outline-rounded" class="mr-3" />
        </template>
        <v-list-item-title>{{ $t("editRole") }}</v-list-item-title>
      </v-list-item>
      <v-list-item @click="emit('copy')">
        <template #prepend>
          <Icon name="material-symbols:content-copy-outline-rounded" class="mr-3" />
        </template>
        <v-list-item-title>{{ $t("copyRole") }}</v-list-item-title>
      </v-list-item>
      <v-list-item v-if="!props.isDefault" @click="emit('setDefault')">
        <template #prepend>
          <Icon name="material-symbols:star-outline-rounded" class="mr-3" />
        </template>
        <v-list-item-title>{{ $t("setAsDefault") }}</v-list-item-title>
      </v-list-item>
      <v-list-item v-if="(props.users ?? 0) > 0" @click="emit('move')">
        <template #prepend>
          <Icon name="material-symbols:move-up-rounded" class="mr-3" />
        </template>
        <v-list-item-title>{{ $t("moveUsers") }}</v-list-item-title>
      </v-list-item>

      <template v-if="props.canUp || props.canDown">
        <v-divider class="my-1" />
        <v-list-item v-if="props.canUp" @click="emit('up')">
          <template #prepend>
            <Icon name="material-symbols:arrow-upward-rounded" class="mr-3" />
          </template>
          <v-list-item-title>{{ $t("moveUp") }}</v-list-item-title>
        </v-list-item>
        <v-list-item v-if="props.canDown" @click="emit('down')">
          <template #prepend>
            <Icon name="material-symbols:arrow-downward-rounded" class="mr-3" />
          </template>
          <v-list-item-title>{{ $t("moveDown") }}</v-list-item-title>
        </v-list-item>
      </template>

      <v-divider class="my-1" />
      <!-- Not :disabled, so keyboard and screen-reader users can still reach the reason -->
      <v-list-item
        :base-color="props.blockReason ? undefined : 'error'"
        :aria-disabled="props.blockReason ? 'true' : undefined"
        :class="{ 'role-delete--blocked': props.blockReason }"
        @click="!props.blockReason && emit('delete')"
      >
        <template #prepend>
          <Icon name="material-symbols:delete-outline-rounded" class="mr-3" />
        </template>
        <v-list-item-title>{{ $t("Delete") }}</v-list-item-title>
        <v-list-item-subtitle v-if="props.blockReason" class="role-block-reason">
          {{ props.blockReason }}
        </v-list-item-subtitle>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
const props = defineProps<{ blockReason: string; isDefault?: boolean; users?: number; canUp?: boolean; canDown?: boolean }>();
const emit = defineEmits<{ edit: []; delete: []; copy: []; setDefault: []; move: []; up: []; down: [] }>();
</script>
<style scoped>
.role-delete--blocked {
  color: var(--color-text-subtle);
  cursor: default;
}
.role-block-reason {
  white-space: normal;
  -webkit-line-clamp: unset;
  color: var(--color-text-subtle);
  opacity: 1;
}
</style>
