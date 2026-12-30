<template>
  <!-- A menu's uploaded icon and its path -->
  <v-row class="ma-0" :align="'center'" justify="start">
    <div class="bg-grey-lighten-2 rounded-lg pa-2 mx-2" style="width: 40px">
      <v-img
        :src="'/api/image/menu?filePath=' + encodeURIComponent(props.icon)"
        :alt="`${props.icon}`"
        cover
        ><template v-slot:placeholder>
          <v-row :align="'center'" class="fill-height ma-0" justify="center">
            <v-progress-circular
              color="grey-lighten-5"
              indeterminate
            ></v-progress-circular>
          </v-row>
        </template>
      </v-img>
    </div>
    <div>
      <p class="text-secondary">
        {{ props.icon ?? "" }}
      </p>
    </div>
  </v-row>
</template>

<script setup lang="ts">
const props = defineProps<{ icon: string }>();
</script>
