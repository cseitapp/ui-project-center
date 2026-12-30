<template>
  <!-- The card inside a v-dialog: title with a close button, content, then actions -->
  <v-row justify="center">
    <v-col cols="12" sm="8" md="6" lg="3">
      <v-card rounded="lg">
        <v-card-title>
          <v-row class="ma-0" :align="'center'">
            <p>{{ props.title }}</p>
            <v-spacer></v-spacer>
            <v-btn
              variant="text"
              density="compact"
              icon=""
              @click="emit('close')"
            >
              <Icon name="mingcute:close-fill" class="text-error" />
            </v-btn>
          </v-row>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text>
          <slot />
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <slot name="actions" />
        </v-card-actions>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
const props = defineProps<{ title: string }>();
const emit = defineEmits(["close"]);
</script>
