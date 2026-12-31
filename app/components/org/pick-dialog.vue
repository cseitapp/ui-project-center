<template>
  <!-- Shell of the pick dialogs on the employee details page: title, filter box, list, then Cancel / Add (n) -->
  <v-dialog v-model="open" max-width="560" scrollable :fullscreen="phone">
    <v-card rounded="lg" class="pick-dialog">
      <header class="pick-dialog__head">
        <h2 class="pick-dialog__title">{{ props.title }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <div class="pick-dialog__filter">
        <v-text-field
          v-model="query"
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          hide-details
          clearable
          :placeholder="$t('filterList')"
          :aria-label="$t('filterList')"
        >
          <template #prepend-inner>
            <Icon name="material-symbols:search-rounded" size="1.2rem" class="pick-dialog__muted" />
          </template>
        </v-text-field>
      </div>
      <v-card-text class="pick-dialog__body">
        <slot />
      </v-card-text>
      <footer class="pick-dialog__foot">
        <v-btn variant="text" rounded="lg" class="text-none" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :disabled="props.count == 0" @click="emit('save')">
          {{ $t("pickAddCount", { n: props.count }) }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";

const open = defineModel<boolean>();
const query = defineModel<string>("query", { default: "" });
const props = defineProps<{ title: string; count: number }>();
const emit = defineEmits<{ save: [] }>();
const { xs: phone } = useDisplay();

watch(open, (v) => {
  if (v) query.value = "";
});
</script>

<style scoped>
.pick-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 8px 24px;
}
.pick-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.pick-dialog__filter {
  padding: 4px 24px 12px;
  border-bottom: 1px solid var(--color-line);
}
.pick-dialog__muted {
  color: var(--color-text-subtle);
}
.pick-dialog__body {
  min-height: 240px;
  padding: 8px 12px !important;
}
.pick-dialog__body :deep(.pick-group) {
  padding: 12px 12px 4px;
  font-size: var(--font-size-small);
  font-weight: 600;
  color: var(--color-text-subtle);
}
.pick-dialog__body :deep(.pick-group--sub) {
  padding-left: 24px;
}
.pick-dialog__body :deep(.pick-empty) {
  padding: 40px 16px;
  text-align: center;
  color: var(--color-text-subtle);
}
.pick-dialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--color-line);
}

@media (max-width: 599px) {
  .pick-dialog__head {
    padding: 12px 8px 4px 16px;
  }
  .pick-dialog__filter {
    padding: 4px 16px 12px;
  }
}
</style>
