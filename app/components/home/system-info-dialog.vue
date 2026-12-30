<template>
  <!-- A system's details and the people who look after it -->
  <v-dialog v-model="open" max-width="560">
    <v-card v-if="props.project" rounded="xl">
      <v-card-title class="d-flex align-center pa-4">
        <v-avatar color="primary" variant="tonal" size="48" class="mr-3">
          <Icon :name="props.project.PRO_ICON || 'gg:website'" size="1.8rem" class="text-primary" />
        </v-avatar>
        <div class="flex-grow-1" style="min-width: 0">
          <p class="text-title text-truncate">{{ props.project.PRO_NAME_LA }}</p>
          <p class="text-second text-truncate">{{ props.project.PRO_NAME_EN }}</p>
        </div>
        <v-btn icon="" variant="text" density="compact" @click="open = false">
          <Icon name="mingcute:close-fill" class="text-error" />
        </v-btn>
      </v-card-title>
      <v-divider></v-divider>

      <v-card-text class="overflow-auto" style="max-height: 70vh">
        <v-table density="compact" class="mb-4 info-table">
          <tbody>
            <tr>
              <td class="text-secondary">{{ $t("id") }}</td>
              <td>
                <v-chip label size="small" color="success">{{ props.project.PRO_ID }}</v-chip>
              </td>
            </tr>
            <tr>
              <td class="text-secondary">{{ $t("type") }}</td>
              <td><base-code-to-text :data="props.type"></base-code-to-text></td>
            </tr>
            <tr>
              <td class="text-secondary">{{ $t("status") }}</td>
              <td><base-code-to-text :data="props.status"></base-code-to-text></td>
            </tr>
            <tr>
              <td class="text-secondary">{{ $t("Address") }}</td>
              <td>
                <a v-if="props.project.ADDRESS" :href="props.project.ADDRESS" target="_blank" rel="noopener">
                  {{ props.project.ADDRESS }}
                </a>
                <span v-else class="text-secondary">-</span>
              </td>
            </tr>
          </tbody>
        </v-table>

        <h4>{{ $t("systemManagers") }}</h4>
        <div v-if="props.managers.length <= 0" class="text-center">
          <base-no-data></base-no-data>
        </div>
        <home-manager-card
          v-for="item in props.managers"
          :key="item.ID"
          :manager="item"
          :type="utilStore.acGetCodetoText(projectStore.getProjectManagerType, item.MN_TYPE)"
        />
      </v-card-text>

      <v-divider></v-divider>
      <v-card-actions class="pa-3">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          variant="flat"
          rounded="lg"
          :disabled="!props.project.ADDRESS"
          @click="emit('open', props.project)"
        >
          <Icon name="material-symbols:open-in-new" class="mr-1 text-white" />
          {{ $t("openSystem") }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
const open = defineModel<boolean>();
const props = defineProps<{
  project?: ProjectListModel;
  managers: ProjectManagerModel[];
  type?: CodeAndTextModel;
  status?: CodeAndTextModel;
}>();
const emit = defineEmits<{ open: [project: ProjectListModel] }>();
const utilStore = useUtilStore();
const projectStore = useProjectStore();
</script>

<style scoped>
.info-table td:first-child {
  width: 30%;
  white-space: nowrap;
}
.info-table tr {
  background: transparent !important;
}
</style>
