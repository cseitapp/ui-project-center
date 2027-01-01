<template>
  <!-- The last changes to this system's roles, menus and people. Only for those the API lets see them
       (ADMIN / DEV, or the people responsible for the system): otherwise nothing shows. -->
  <project-detail-section v-if="allowed" :title="$t('changeHistory')" :hint="$t('lastNDays', { n: DAYS })">
    <template #action>
      <v-btn
        variant="text"
        color="primary"
        rounded="lg"
        size="small"
        class="text-none"
        :to="'/project/history/' + props.projectId"
      >
        {{ $t("seeAllHistory") }}
        <Icon name="material-symbols:arrow-forward-rounded" size="1rem" class="ml-1" />
      </v-btn>
    </template>

    <p v-if="rows.length == 0" class="hs-empty">{{ $t("auditNone") }}</p>
    <ul v-else class="hs-list">
      <project-audit-entry v-for="r in rows" :key="r.AUDIT_ID" :log="r" />
    </ul>
  </project-detail-section>
</template>

<script setup lang="ts">
const DAYS = 30;
const SHOW = 5;

const props = defineProps<{ projectId: string }>();
// count: how many changes in DAYS; denied: this user may not see the history
const emit = defineEmits<{ count: [number]; denied: [] }>();

const allowed = ref(false);
const rows = ref<AuditLogModel[]>([]);

onMounted(async () => {
  const result = await auditService.list({ project_id: props.projectId, days: DAYS, limit: SHOW });
  if (result.ERROR_CODE != "00") {
    emit("denied");
    return;
  }
  rows.value = dataOf<AuditLogModel>(result);
  allowed.value = true;
  emit("count", Number(result.TOTAL ?? rows.value.length));
});
</script>

<style scoped>
.hs-empty {
  padding: 24px 18px;
  color: var(--color-text-subtle);
}
.hs-list {
  list-style: none;
}
</style>
