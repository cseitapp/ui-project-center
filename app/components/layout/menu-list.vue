<template>
  <!-- The side menu: Home, the user's menus grouped under their main menus, then the guide -->
  <div>
    <v-list density="compact" nav class="menu-list">
      <layout-menu-item :item="HOME_ITEM" :name="nameOf(HOME_ITEM)" :active="isActive(HOME_ITEM)" />
      <layout-menu-item v-if="isBranchManager && !branchInMenus" :item="BRANCH_ITEM" :name="nameOf(BRANCH_ITEM)" :active="isActive(BRANCH_ITEM)" />

      <template v-for="main in mainMenus" :key="main.MENU_ID">
        <v-list-subheader class="menu-list__heading">{{ nameOf(main) }}</v-list-subheader>
        <layout-menu-item
          v-for="item in pagesOf(main)"
          :key="item.MENU_ID"
          :item="item"
          :name="nameOf(item)"
          :active="isActive(item)"
        />
      </template>

      <v-list-subheader class="menu-list__heading">{{ $t("manual") }}</v-list-subheader>
      <layout-menu-item :item="GUIDELINE_ITEM" :name="nameOf(GUIDELINE_ITEM)" :active="isActive(GUIDELINE_ITEM)" />
    </v-list>
  </div>
</template>

<script setup lang="ts">
const { mainMenus, pagesOf, nameOf, isActive, branchInMenus } = useNavMenu();
const { isBranchManager } = useBranchManager();
</script>

<style scoped>
.menu-list {
  padding: 12px;
}
.menu-list__heading {
  min-height: 0;
  padding: 20px 12px 6px !important;
  font-size: var(--font-size-small);
  font-weight: 600;
  color: var(--color-text-subtle);
}
</style>
