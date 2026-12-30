<template>
  <v-navigation-drawer
    v-model="open"
    style="border: none"
    class="gradient-bg-primary-bottom-top"
  >
    <template v-slot:prepend>
      <div class="text-center" v-if="$isMobile($vuetify, ['XS', 'SM'])">
        <v-row class="ma-1" justify="center">
          <div>
            <v-img
              height="90"
              width="70"
              :src="$profilePath(loginStore.user?.PICTURE)"
              aspect-ratio="1"
              class="rounded-lg"
              :alt="`${loginStore.user?.PICTURE}`"
            >
              <template v-slot:placeholder>
                <v-row
                  :align="'center'"
                  class="fill-height ma-0"
                  justify="center"
                >
                  <v-progress-circular
                    color="grey-lighten-5"
                    indeterminate
                  ></v-progress-circular>
                </v-row>
              </template>
              <template v-slot:error>
                <v-img
                  height="110"
                  width="90"
                  class="rounded-lg"
                  src="~/assets/img/profile.jpg"
                ></v-img>
              </template>
            </v-img>
          </div>
        </v-row>
        <p>
          <v-chip
            :text="loginStore.user?.USER_NAME"
            variant="tonal"
            color="secondary"
            class="px-1"
            size="small"
            label
          ></v-chip>
          {{ loginStore.user?.FULL_NAME_LA }}
        </p>
        <p class="text-second">{{ loginStore.user?.TEAM_NAME }}</p>
      </div>
    </template>
    <div>
      <layout-menu-list></layout-menu-list>
    </div>
    <template v-slot:append>
      <div class="pa-2">
        <layout-logout></layout-logout>
      </div>
    </template>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
// Side menu: on small screens the signed-in user, then the menus and logout
const open = defineModel<boolean>();
const loginStore = useLoginStore();
</script>
