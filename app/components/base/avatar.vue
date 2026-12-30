<template>
  <!-- A profile picture; shows the default picture when it cannot load -->
  <v-avatar color="grey" :size="props.size">
    <v-img :src="nuxtApp.$profilePath(props.picture)" cover
      ><template v-slot:placeholder>
        <v-row :align="'center'" class="fill-height ma-0" justify="center">
          <v-progress-circular
            color="grey-lighten-5"
            indeterminate
          ></v-progress-circular>
        </v-row>
      </template>
      <template v-slot:error>
        <v-img cover class="rounded-lg" src="~/assets/img/profile.jpg"></v-img>
      </template>
    </v-img>
  </v-avatar>
</template>

<script setup lang="ts">
const nuxtApp: any = useNuxtApp();
const props = defineProps<{ picture?: string | null; size?: number | string }>();
</script>
