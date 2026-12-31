<template>
  <!-- Row menu on the sessions page: token chain, end this session, end all of this person's -->
  <v-menu location="bottom end">
    <template #activator="{ props: menu }">
      <v-btn v-bind="menu" icon="" variant="text" size="small" :aria-label="$t('sessionActionsFor', { name: props.name })">
        <Icon name="material-symbols:more-vert" size="1.25rem" />
      </v-btn>
    </template>
    <v-list density="compact" rounded="lg" min-width="240" max-width="320">
      <v-list-item @click="emit('tokens')">
        <template #prepend>
          <Icon name="material-symbols:timeline-outline-rounded" class="mr-3" />
        </template>
        <v-list-item-title>{{ $t("viewTokenChain") }}</v-list-item-title>
      </v-list-item>
      <template v-if="props.canRevoke && (props.active || props.userActive > 0)">
        <v-divider class="my-1" />
        <v-list-item v-if="props.active" class="sr-danger" @click="emit('revoke')">
          <template #prepend>
            <Icon name="material-symbols:logout-rounded" class="mr-3" />
          </template>
          <v-list-item-title>{{ $t("revokeSession") }}</v-list-item-title>
        </v-list-item>
        <v-list-item v-if="props.userActive > 0" class="sr-danger" @click="emit('revokeUser')">
          <template #prepend>
            <Icon name="material-symbols:devices-off-outline-rounded" class="mr-3" />
          </template>
          <v-list-item-title>{{ $t("revokeUserSessions") }}</v-list-item-title>
        </v-list-item>
      </template>
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
const props = defineProps<{ name: string; active: boolean; userActive: number; canRevoke: boolean }>();
const emit = defineEmits<{ tokens: []; revoke: []; revokeUser: [] }>();
</script>

<style scoped>
.sr-danger {
  color: rgb(var(--v-theme-error));
}
</style>
