<template>
  <!-- One system on the home page: opens it on click; ⓘ shows its details -->
  <v-hover v-slot="{ isHovering, props: hover }">
    <v-card
      v-bind="hover"
      rounded="xl"
      :elevation="isHovering ? 6 : 0"
      class="system-tile h-100"
      :class="{ 'system-tile--disabled': !props.project.ADDRESS }"
      @click="emit('open', props.project)"
    >
      <v-btn
        icon=""
        variant="text"
        size="small"
        density="comfortable"
        class="system-tile__info"
        :aria-label="$t('systemInfo')"
        @click.stop="emit('info', props.project)"
      >
        <Icon name="material-symbols:info-outline-rounded" />
      </v-btn>

      <v-card-text class="d-flex flex-column align-center text-center pt-6">
        <v-avatar color="primary" variant="tonal" size="72" class="mb-3">
          <Icon :name="props.project.PRO_ICON || 'gg:website'" size="2.6rem" class="text-primary" />
        </v-avatar>
        <p class="system-tile__name">{{ props.project.PRO_NAME_LA }}</p>
        <p class="text-second system-tile__name">{{ props.project.PRO_NAME_EN }}</p>
        <v-chip
          v-if="props.status && props.project.PRO_STATUS != 'A'"
          size="x-small"
          variant="tonal"
          :class="props.status.CLASS"
          class="mt-2"
          label
        >
          {{ props.status.TEXT }}
        </v-chip>
      </v-card-text>
    </v-card>
  </v-hover>
</template>

<script setup lang="ts">
const props = defineProps<{ project: ProjectListModel; status?: CodeAndTextModel }>();
const emit = defineEmits<{
  open: [project: ProjectListModel];
  info: [project: ProjectListModel];
}>();
</script>

<style scoped>
.system-tile {
  position: relative;
  min-height: 190px;
  transition: box-shadow 0.2s, transform 0.2s;
}
.system-tile:hover {
  transform: translateY(-2px);
}
.system-tile--disabled {
  opacity: 0.6;
}
.system-tile__info {
  position: absolute;
  top: 6px;
  right: 6px;
}
/* Two lines at most, so every tile keeps the same height */
.system-tile__name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
