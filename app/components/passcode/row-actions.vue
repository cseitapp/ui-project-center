<template>
  <!-- Row menu on the passcode page. Unlocking sits in the row itself, so it isn't here. -->
  <v-menu location="bottom end">
    <template #activator="{ props: menu }">
      <v-btn v-bind="menu" icon="" variant="text" size="small" :aria-label="$t('moreActions')">
        <Icon name="material-symbols:more-vert" size="1.25rem" />
      </v-btn>
    </template>
    <v-list density="compact" rounded="lg" min-width="220">
      <v-list-item @click="emit('reset')">
        <template #prepend><Icon name="material-symbols:lock-reset-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("resetPasscode") }}</v-list-item-title>
      </v-list-item>
      <v-list-item @click="emit('change')">
        <template #prepend><Icon name="material-symbols:password-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("changePasscode") }}</v-list-item-title>
      </v-list-item>
      <v-list-item @click="emit('history')">
        <template #prepend><Icon name="material-symbols:history-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("viewHistory") }}</v-list-item-title>
      </v-list-item>
      <v-list-item v-if="!locked" @click="emit('lock')">
        <template #prepend><Icon name="material-symbols:lock-outline" class="mr-3" /></template>
        <v-list-item-title>{{ $t("lockPasscode") }}</v-list-item-title>
      </v-list-item>
      <v-list-item @click="emit('toggle')">
        <template #prepend>
          <Icon :name="active ? 'material-symbols:toggle-off-outline' : 'material-symbols:toggle-on-outline'" class="mr-3" />
        </template>
        <v-list-item-title>{{ active ? $t("turnOffPasscode") : $t("turnOnPasscode") }}</v-list-item-title>
      </v-list-item>
      <template v-if="props.canDelete">
        <v-divider class="my-1" />
        <v-list-item base-color="error" @click="emit('delete')">
          <template #prepend><Icon name="material-symbols:delete-outline-rounded" class="mr-3" /></template>
          <v-list-item-title>{{ $t("Delete") }}</v-list-item-title>
        </v-list-item>
      </template>
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
const props = defineProps<{ item: PasscodeInfoModel; canDelete: boolean }>();
const emit = defineEmits<{ reset: []; change: []; history: []; lock: []; toggle: []; delete: [] }>();
const locked = computed(() => props.item.IS_LOCKED == 1);
const active = computed(() => props.item.PASSCODE_STATUS == "A");
</script>
