<template>
  <v-app-bar scroll-behavior="elevate" elevation="1">
    <template v-slot:prepend>
      <v-app-bar-nav-icon @click.stop="emit('toggle-drawer')"></v-app-bar-nav-icon>
    </template>

    <v-app-bar-title>
      <div class="pt-1">
        <img src="~/assets/img/logo/logo_cse.png" height="55" />
      </div>
    </v-app-bar-title>

    <template v-slot:append>
      <!-- {{ $vuetify.display.name }} -->
      <v-row
        class="ma-0"
        :align="'center'"
        v-if="!$isMobile($vuetify, ['XS', 'SM'])"
      >
        <v-col>
          <v-avatar color="grey" size="50" class="ml-2">
            <v-img
              :src="$profilePath(loginStore.user?.PICTURE)"
              :alt="`${loginStore.user?.PICTURE}`"
              cover
              ><template v-slot:placeholder>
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
                  cover
                  class="rounded-lg"
                  src="~/assets/img/profile.jpg"
                ></v-img> </template
            ></v-img>
          </v-avatar>
        </v-col>

        <div>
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
      </v-row>
    </template>
  </v-app-bar>
</template>

<script setup lang="ts">
// Top bar: menu button, logo and, on wide screens, the signed-in user
const emit = defineEmits(["toggle-drawer"]);
const loginStore = useLoginStore();
</script>
