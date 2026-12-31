<template>
  <!-- Row menu on the system users page: edit role, action history, device reset and its history (ADMIN), delete -->
  <v-menu location="bottom end">
    <template #activator="{ props: menu }">
      <v-btn v-bind="menu" icon="" variant="text" size="small" :aria-label="$t('moreActions')">
        <Icon name="material-symbols:more-vert" size="1.25rem" />
      </v-btn>
    </template>
    <v-list density="compact" rounded="lg" min-width="220">
      <v-list-item @click="emit('edit')">
        <template #prepend>
          <Icon name="material-symbols:edit-outline-rounded" class="mr-3" />
        </template>
        <v-list-item-title>{{ $t("editRole") }}</v-list-item-title>
      </v-list-item>

      <v-list-item @click="emit('history')">
        <template #prepend>
          <Icon name="material-symbols:history-rounded" class="mr-3" />
        </template>
        <v-list-item-title>{{ $t("viewHistory") }}</v-list-item-title>
      </v-list-item>

      <template v-if="props.isAdmin">
        <v-list-item :disabled="!props.item.DEVICE_CODE" @click="emit('resetDevice')">
          <template #prepend>
            <Icon name="material-symbols:phonelink-erase-rounded" class="mr-3" />
          </template>
          <v-list-item-title>{{ $t("resetDevice") }}</v-list-item-title>
          <v-list-item-subtitle v-if="!props.item.DEVICE_CODE">{{ $t("noDevice") }}</v-list-item-subtitle>
        </v-list-item>
        <dl v-if="props.item.LAST_RESET_CODE" class="reset-history">
          <div>
            <dt>{{ $t("lastResetTime") }}</dt>
            <dd>{{ props.item.LAST_RESET_CODE }}</dd>
          </div>
          <div>
            <dt>{{ $t("lastResetBy") }}</dt>
            <dd class="reset-history__code">{{ props.item.USER_RESET || "—" }}</dd>
          </div>
          <div>
            <dt>{{ $t("resetCount") }}</dt>
            <dd>{{ $t("timesCount", { n: props.item.RESETED_COUNT ?? 0 }) }}</dd>
          </div>
        </dl>
      </template>

      <v-divider class="my-1" />
      <v-list-item base-color="error" @click="emit('delete')">
        <template #prepend>
          <Icon name="material-symbols:delete-outline-rounded" class="mr-3" />
        </template>
        <v-list-item-title>{{ $t("Delete") }}</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
const props = defineProps<{ item: UserRoleModel; isAdmin: boolean }>();
const emit = defineEmits<{ edit: []; history: []; resetDevice: []; delete: [] }>();
</script>

<style scoped>
/* Read-only facts under the reset action */
.reset-history {
  margin: 2px 12px 6px 48px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--color-surface-page);
  font-size: var(--font-size-small);
}
.reset-history div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.reset-history dt {
  color: var(--color-text-subtle);
}
.reset-history dd {
  color: var(--color-text-strong);
  font-variant-numeric: tabular-nums;
}
.reset-history__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
</style>
