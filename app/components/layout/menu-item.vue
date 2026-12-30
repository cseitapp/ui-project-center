<template>
  <!-- One page link in the side menu -->
  <v-list-item
    :to="props.item.PATH || undefined"
    :active="props.active"
    :aria-current="props.active ? 'page' : undefined"
    rounded="lg"
    class="menu-item"
    active-class="menu-item--active"
  >
    <template v-slot:prepend>
      <Icon :name="props.item.CSS_ICON || 'material-symbols:circle-outline'" size="1.25rem" class="menu-item__icon" />
    </template>
    <v-list-item-title class="menu-item__name">{{ props.name }}</v-list-item-title>
  </v-list-item>
</template>

<script setup lang="ts">
const props = defineProps<{ item: MenuModel; name: string; active: boolean }>();
</script>

<style scoped>
.menu-item {
  min-height: 40px !important;
  margin-bottom: 2px;
  color: var(--color-text-strong);
  transition: background-color 150ms ease-out, color 150ms ease-out;
}
.menu-item__icon {
  margin-right: 12px;
  color: var(--color-icon);
}
.menu-item__name {
  font-size: var(--font-size-root);
  line-height: 1.4;
}
.menu-item:hover:not(.menu-item--active) {
  background-color: var(--color-hover);
}
.menu-item:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
.menu-item--active {
  background-color: var(--color-primary) !important;
  color: #fff !important;
}
.menu-item--active .menu-item__icon {
  color: #fff;
}
.menu-item--active .menu-item__name {
  font-weight: 600;
}
/* Vuetify's own active overlay would tint our filled background */
.menu-item--active :deep(.v-list-item__overlay) {
  opacity: 0 !important;
}
</style>
