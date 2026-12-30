<template>
  <!-- One sub menu: icon, ID, names, path, uploaded icon and status; actions on the right -->
  <v-row class="ma-0" :align="'center'">
    <div class="px-2">
      <Icon
        v-if="props.item.CSS_ICON"
        :name="props.item.CSS_ICON"
        size="1.8rem"
        class="mx-2"
      ></Icon>
      <p class="text-secondary">{{ props.item.MENU_ID }}</p>
    </div>
    <v-col cols="12" md="3">
      <p>{{ props.item.MENU_NAME_LA }}</p>
      <p class="text-secondary">{{ props.item.MENU_NAME_EN }}</p>
    </v-col>
    <v-col cols="12" md="3">
      <div>
        <p>
          <span class="text-secondary">Path: </span>{{ props.item.PATH ?? "" }}
        </p>
      </div>
    </v-col>
    <v-col cols="12" md="3" v-if="props.item.ICON">
      <menu-icon-image :icon="props.item.ICON" />
    </v-col>

    <div class="mx-3">
      <base-code-to-text
        :data="utilStore.acGetCodetoText(menuStore.getMenuStatus, props.item.ENABLE)"
      ></base-code-to-text>
    </div>
    <v-spacer></v-spacer>
    <slot name="actions" />
  </v-row>
</template>

<script setup lang="ts">
const props = defineProps<{ item: AllMenuModel }>();
const utilStore = useUtilStore();
const menuStore = useMenuStore();
</script>
