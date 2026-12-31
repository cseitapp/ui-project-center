<template>
  <!-- Row menu on the groups page. A group that still has systems can't be deleted. -->
  <v-menu location="bottom end">
    <template #activator="{ props: menu }">
      <v-btn v-bind="menu" icon="" variant="text" size="small" :aria-label="$t('moreActions')">
        <Icon name="material-symbols:more-vert" size="1.25rem" />
      </v-btn>
    </template>
    <v-list density="compact" rounded="lg" min-width="230">
      <v-list-item @click="emit('edit')">
        <template #prepend><Icon name="material-symbols:edit-outline-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("editGroup") }}</v-list-item-title>
      </v-list-item>
      <v-list-item @click="emit('toggle')">
        <template #prepend>
          <Icon :name="active ? 'material-symbols:toggle-off-outline' : 'material-symbols:toggle-on-outline'" class="mr-3" />
        </template>
        <v-list-item-title>{{ active ? $t("turnOffGroup") : $t("turnOnGroup") }}</v-list-item-title>
      </v-list-item>
      <v-divider class="my-1" />
      <v-list-item base-color="error" :disabled="props.systems > 0" @click="emit('delete')">
        <template #prepend><Icon name="material-symbols:delete-outline-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("Delete") }}</v-list-item-title>
        <v-list-item-subtitle v-if="props.systems > 0" class="grp-blocked">
          {{ $t("groupHasSystems", { n: props.systems }, props.systems) }}
        </v-list-item-subtitle>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
const props = defineProps<{ item: ProjectGroupModel; systems: number }>();
const emit = defineEmits<{ edit: []; toggle: []; delete: [] }>();
const active = computed(() => props.item.GROUP_STATUS == "A");
</script>

<style scoped>
.grp-blocked {
  white-space: normal;
  max-width: 200px;
}
</style>
