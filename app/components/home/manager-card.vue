<template>
  <!-- A person who looks after a system, with ways to reach them -->
  <div class="border-sm rounded-lg pa-3 my-2">
    <v-row class="ma-0" :align="'center'" no-gutters>
      <base-avatar :picture="props.manager.PICTURE" size="56" class="mr-3" />
      <v-col>
        <p>{{ props.manager.FULL_NAME_LA }}</p>
        <p class="text-second">{{ props.manager.FULL_NAME_EN }}</p>
        <p class="text-second">{{ props.manager.POS_DESC }}</p>
      </v-col>
      <base-code-to-text :data="props.type"></base-code-to-text>
    </v-row>
    <div class="d-flex flex-wrap ga-2 mt-2">
      <v-btn
        v-if="props.manager.EMAIL"
        :href="'mailto:' + props.manager.EMAIL"
        variant="tonal"
        size="small"
        color="primary"
        rounded="lg"
      >
        <Icon name="material-symbols:mail-outline" class="mr-1 text-primary" />
        {{ props.manager.EMAIL }}
      </v-btn>
      <v-btn
        v-if="props.manager.MOBILE"
        variant="tonal"
        size="small"
        color="success"
        rounded="lg"
        @click="openWhatsApp(props.manager.MOBILE)"
      >
        <Icon name="ic:baseline-whatsapp" class="mr-1 text-success" />
        {{ props.manager.MOBILE }}
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ manager: ProjectManagerModel; type?: CodeAndTextModel }>();
const nuxtApp: any = useNuxtApp();

function openWhatsApp(number: string) {
  const text = nuxtApp.$t("greeting");
  window.location.href = `whatsapp://send?phone=${Number(number)}&text=${text}`;
}
</script>
