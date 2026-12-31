<template>
  <!-- Row menu on the users page. Unlocking sits in the row itself, so it isn't here. -->
  <v-menu location="bottom end">
    <template #activator="{ props: menu }">
      <v-btn v-bind="menu" icon="" variant="text" size="small" :aria-label="$t('moreActions')">
        <Icon name="material-symbols:more-vert" size="1.25rem" />
      </v-btn>
    </template>
    <v-list density="compact" rounded="lg" min-width="240">
      <v-list-item @click="emit('change')">
        <template #prepend><Icon name="material-symbols:password-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("changePassword") }}</v-list-item-title>
      </v-list-item>
      <v-list-item v-if="props.isAdmin" @click="emit('reset')">
        <template #prepend><Icon name="material-symbols:lock-reset-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("resetPassword") }}</v-list-item-title>
      </v-list-item>
      <v-list-item @click="emit('resetDefault')">
        <template #prepend><Icon name="material-symbols:restart-alt-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("resetToDefaultPassword") }}</v-list-item-title>
      </v-list-item>
      <v-list-item @click="emit('history')">
        <template #prepend><Icon name="material-symbols:history-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("viewHistory") }}</v-list-item-title>
      </v-list-item>
      <v-divider class="my-1" />
      <v-list-item v-if="!locked" @click="emit('lock')">
        <template #prepend><Icon name="material-symbols:lock-outline" class="mr-3" /></template>
        <v-list-item-title>{{ $t("lockUser") }}</v-list-item-title>
      </v-list-item>
      <v-list-item @click="emit('toggle')">
        <template #prepend>
          <Icon :name="active ? 'material-symbols:toggle-off-outline' : 'material-symbols:toggle-on-outline'" class="mr-3" />
        </template>
        <v-list-item-title>{{ active ? $t("turnOffUser") : $t("turnOnUser") }}</v-list-item-title>
      </v-list-item>
      <v-list-item v-if="props.isAdmin" @click="emit('resetDevices')">
        <template #prepend><Icon name="material-symbols:phonelink-erase-rounded" class="mr-3" /></template>
        <v-list-item-title>{{ $t("resetAllDevices") }}</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
const props = defineProps<{ item: UserLoginModel; isAdmin: boolean }>();
const emit = defineEmits<{
  change: [];
  reset: [];
  resetDefault: [];
  history: [];
  lock: [];
  toggle: [];
  resetDevices: [];
}>();
const locked = computed(() => props.item.IS_LOCK == 1);
const active = computed(() => props.item.USER_STATUS == 1);
</script>
