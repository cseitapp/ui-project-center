<template>
  <!-- The card inside a v-dialog: title with a close button, content, then actions -->
  <v-row justify="center">
    <v-col cols="12" v-bind="widths[props.width]">
      <v-card rounded="lg" :elevation="props.flat ? 0 : undefined">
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
        <v-card-text
          :class="[props.bodyClass, { 'overflow-auto': props.maxHeight }]"
          :style="props.maxHeight ? { maxHeight: props.maxHeight } : undefined"
        >
          <slot />
        </v-card-text>
        <template v-if="slots.actions">
          <v-divider></v-divider>
          <v-card-actions>
            <slot name="actions" />
          </v-card-actions>
        </template>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title: string;
    // small: forms; medium: lists to pick from; wide: tables
    width?: "small" | "medium" | "wide";
    flat?: boolean;
    // Scrolls the content past this height, e.g. "75vh"
    maxHeight?: string;
    bodyClass?: string;
  }>(),
  { width: "small" }
);
const emit = defineEmits(["close"]);
const slots = useSlots();

const widths = {
  small: { sm: 8, md: 6, lg: 3 },
  medium: { sm: 8, md: 6, lg: 4 },
  wide: { lg: 10 },
};
</script>
