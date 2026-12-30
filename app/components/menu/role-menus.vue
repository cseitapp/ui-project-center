<template>
  <!-- The menus a role can open, main menus with their sub menus -->
  <div v-if="menus.length > 0">
    <div v-for="m in menus.filter((el) => el.TYPE == 'M')">
      <div>
        <v-row class="mx-0 my-2">
          <div>
            <p>{{ m.MENU_NAME_LA }}</p>
            <p class="text-secondary">{{ m.MENU_NAME_EN }}</p>
          </div>

          <v-spacer></v-spacer>
          <base-delete-button @click="emit('delete', m)" />
        </v-row>
      </div>

      <v-divider></v-divider>
      <div
        v-for="item in menus.filter((el) => el.SUB_MENU_ID == m.MENU_ID)"
        :key="item.MENU_ID"
      >
        <v-row class="ma-0" :align="'center'">
          <Icon
            v-if="item.CSS_ICON"
            :name="item.CSS_ICON"
            size="1.8rem"
            class="mx-2"
          ></Icon>
          <v-col cols="12" md="4">
            <p>{{ item.MENU_NAME_LA }}</p>
            <p class="text-secondary">
              {{ item.MENU_NAME_EN }}
            </p>
          </v-col>
          <v-col cols="12" md="4">
            <div>
              <p>
                <span class="text-secondary">Path: </span>{{ item.PATH ?? "" }}
              </p>
            </div>
          </v-col>

          <div class="mx-3">
            <base-code-to-text
              :data="utilStore.acGetCodetoText(menuStore.getMenuStatus, item.ENABLE)"
            ></base-code-to-text>
          </div>
          <v-spacer></v-spacer>
          <base-delete-button @click="emit('delete', item)" />
        </v-row>
      </div>
    </div>
  </div>
  <div v-else class="text-center">
    <base-no-data></base-no-data>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ roleId: any }>();
const emit = defineEmits<{ delete: [menu: MenuModel] }>();
const utilStore = useUtilStore();
const menuStore = useMenuStore();

const menus = computed(() =>
  menuStore.roleMenuList.filter((el) => el.ROLE_ID == props.roleId)
);
</script>
