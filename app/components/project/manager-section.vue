<template>
  <!-- Responsible people of a system: developer / assistant, with contact details -->
  <project-detail-section :title="$t('responsiblePeople')">
    <template v-if="props.canEdit" #action>
      <project-add-manager :project-id="props.projectId" @on-success="load">
        <template #content>
          <v-btn variant="outlined" rounded="lg" class="text-none section-btn">
            <Icon name="material-symbols:person-add-outline-rounded" size="1.2rem" class="mr-1" />
            {{ $t("addPerson") }}
          </v-btn>
        </template>
      </project-add-manager>
    </template>

    <div v-if="people.length" class="people">
      <article v-for="p in people" :key="p.ID" class="person">
        <base-image-profile :picture="p.PICTURE ?? ''" :size="44" />
        <div class="person__text">
          <p class="person__name">{{ locale == "en" ? p.FULL_NAME_EN || p.FULL_NAME_LA : p.FULL_NAME_LA }}</p>
          <p class="person__role">
            {{ typeOf(p.MN_TYPE)?.TEXT }}<template v-if="p.POS_DESC"> · {{ p.POS_DESC }}</template>
          </p>
          <a v-if="p.MOBILE" :href="'tel:' + p.MOBILE" class="person__contact">{{ p.MOBILE }}</a>
          <a v-if="p.EMAIL" :href="'mailto:' + p.EMAIL" class="person__contact">
            <!-- A long address wraps after the @ rather than mid-word -->
            {{ p.EMAIL.split("@")[0] }}<template v-if="p.EMAIL.includes('@')">@<wbr />{{ p.EMAIL.slice(p.EMAIL.indexOf("@") + 1) }}</template>
          </a>
        </div>
        <div v-if="props.canEdit" class="person__actions">
          <project-add-manager :project-id="p.PRO_ID" :item="p" @on-success="load">
            <template #content>
              <v-btn icon="" variant="text" size="small" :aria-label="$t('edit')">
                <Icon name="material-symbols:edit-outline-rounded" size="1.15rem" />
              </v-btn>
            </template>
          </project-add-manager>
          <v-btn icon="" variant="text" size="small" color="error" :aria-label="$t('Delete')" @click="onDelete(p)">
            <Icon name="material-symbols:delete-outline-rounded" size="1.15rem" />
          </v-btn>
        </div>
      </article>
    </div>
    <p v-else class="section-empty">{{ $t("noManagerYet") }}</p>
  </project-detail-section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ projectId: string; canEdit: boolean }>();
const emit = defineEmits<{ count: [n: number] }>();

const nuxtApp: any = useNuxtApp();
const { locale } = useI18n();
const projectStore = useProjectStore();
const utilStore = useUtilStore();

const people = computed(() => projectStore.getProjecManager);
const typeOf = (code: string) => utilStore.acGetCodetoText(projectStore.getProjectManagerType, code);

const load = async () => {
  if (!props.projectId) return;
  await projectStore.acGetProjectManger({ status: "", project_id: props.projectId });
};
watch(() => props.projectId, load, { immediate: true });
watch(() => people.value.length, (n) => emit("count", n), { immediate: true });

const onDelete = (p: ProjectManagerModel) => {
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToDelete"))
    .then(async () => {
      nuxtApp.$openLoading();
      const result: ResponseModel = await projectStore.acInsertProjectManager({
        id: p.ID,
        action: utilStore.getActnoCode.DELETE,
      });
      nuxtApp.$closeLoading();
      if (result.ERROR_CODE == "00") await load();
      else nuxtApp.$openAlert("E", result.ERROR_CODE + ": " + result.ERROR_DESC);
    })
    .catch(() => {});
};
</script>

<style scoped>
/* Neutral like "Open system": Edit stays the only filled blue button */
.section-btn {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.people {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
}
.person {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 16px 18px;
  border-bottom: 1px solid var(--color-line);
  border-right: 1px solid var(--color-line);
  margin: 0 -1px -1px 0;
}
.person__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}
.person__name {
  font-weight: 600;
  color: var(--color-text-strong);
}
.person__role {
  font-size: 13px;
  color: var(--color-text-subtle);
  margin-bottom: 4px;
}
.person__contact {
  font-size: 13px;
  color: var(--color-primary);
  text-decoration: none;
  overflow-wrap: anywhere;
}
.person__contact:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.person__actions {
  display: flex;
  margin: -6px -8px 0 0;
}
.section-empty {
  padding: 24px 18px;
  color: var(--color-text-subtle);
}
</style>
