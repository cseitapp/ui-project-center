<template>
  <!-- The top of a data table: icon and title, buttons, then the search box -->
  <v-row class="ma-0 mt-2" :align="'center'" justify="end">
    <v-col class="text-right" v-bind="widths[props.split].title">
      <v-row :align="'center'">
        <div class="px-4 text-left">
          <v-row class="ma-0" :align="'center'">
            <Icon name="material-symbols:table" size="1.8rem" class="mr-1" />
            <span class="text-title"><b>{{ props.title }}</b></span>
          </v-row>
        </div>
        <v-spacer></v-spacer>
        <slot name="actions" />
      </v-row>
    </v-col>
    <v-col v-bind="widths[props.split].search"
      ><v-text-field
        v-model="search"
        color="text-secondary"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        hide-details
        clearable
        density="compact"
        rounded="lg"
        :label="$t('Search')"
        :placeholder="$t('Search')"
      ></v-text-field
    ></v-col>
  </v-row>
</template>

<script setup lang="ts">
const search = defineModel<string>("search");
const props = withDefaults(
  defineProps<{
    title: string;
    // How the row is shared between the title and the search box
    split?: "default" | "half" | "twoThirds";
  }>(),
  { split: "default" }
);

const widths = {
  default: { title: {}, search: { cols: 12, sm: 6, md: 4, lg: 3 } },
  half: { title: { cols: 12, sm: 6 }, search: { cols: 12, sm: 6 } },
  twoThirds: { title: { cols: 12, sm: 8 }, search: {} },
};
</script>
