<template>
  <!-- When and by whom the user's device code was last reset -->
  <v-menu open-on-hover :close-on-content-click="false">
    <template v-slot:activator="{ props: menuProps }">
      <v-btn
        :variant="'tonal'"
        size="small"
        :color="'secondary'"
        class="ma-1"
        v-bind="menuProps"
      >
        <Icon name="pepicons-pop:dots-y" :class="'text-secondary'" />
      </v-btn>
    </template>
    <v-card rounded="lg">
      <v-table density="compact">
        <tr>
          <td class="text-right px-2">
            <span class="text-secondary mr-1">{{ $t("lastResetTime") }} </span>
          </td>
          <td class="px-2">{{ props.item.LAST_RESET_CODE }}</td>
        </tr>
        <tr>
          <td class="text-right px-2">
            <span class="text-secondary mr-1">{{ $t("lastResetBy") }} </span>
          </td>
          <td class="px-2">{{ props.item.USER_RESET }}</td>
        </tr>
        <tr>
          <td class="text-right px-2">
            <span class="text-secondary mr-1">{{ $t("resetCount") }} </span>
          </td>
          <td class="px-2">{{ $t("timesCount", { n: props.item.RESETED_COUNT }) }}</td>
        </tr>
      </v-table>
    </v-card>
  </v-menu>
</template>

<script setup lang="ts">
const props = defineProps<{ item: any }>();
</script>
