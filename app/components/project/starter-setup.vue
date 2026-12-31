<template>
  <!-- What a new system starts with: roles (none, Admin + User, or copied from another system)
       and its managers. The page creates them after the system is saved. -->
  <fieldset class="st">
    <legend class="d-sr-only">{{ $t("starterSetup") }}</legend>
    <h2 class="st__title" aria-hidden="true">{{ $t("starterSetup") }}</h2>
    <p class="st__sub">{{ $t("starterSetupHint") }}</p>

    <p class="st__label">{{ $t("starterRoles") }}</p>
    <v-chip-group v-model="model.roleMode" mandatory column selected-class="st-chip--on" :aria-label="$t('starterRoles')">
      <v-chip v-for="m in modes" :key="m.value" :value="m.value" variant="outlined" size="small" class="st-chip">
        {{ m.title }}
      </v-chip>
    </v-chip-group>

    <template v-if="model.roleMode == 'copy'">
      <v-autocomplete
        v-model="model.sourceId"
        :items="sourceItems"
        :label="$t('copyRolesFrom')"
        variant="outlined"
        density="comfortable"
        rounded="lg"
        color="primary"
        hide-details="auto"
        class="mt-2"
      />
      <p v-if="loadingRoles" class="st__muted">…</p>
      <p v-else-if="model.sourceId && sourceRoles.length == 0" class="st__muted">{{ $t("sourceHasNoRoles") }}</p>
      <div v-else-if="sourceRoles.length" class="st__roles" role="group" :aria-label="$t('rolesToCopy')">
        <v-checkbox
          v-for="r in sourceRoles"
          :key="r.ROLE_CODE"
          v-model="model.roleCodes"
          :value="r.ROLE_CODE"
          color="primary"
          density="compact"
          hide-details
        >
          <template #label>
            <span class="st__role">{{ roleName(r) }}</span>
            <span class="st__code">{{ r.ROLE_CODE }}</span>
            <span v-if="r.IS_DEFAULT == 1" class="st__tag">{{ $t("defaultRole") }}</span>
          </template>
        </v-checkbox>
      </div>
      <p class="st__note">
        <Icon name="material-symbols:info-outline-rounded" size="1.05rem" />
        {{ $t("copyRolesNoMenus") }}
      </p>
    </template>
    <ul v-else-if="model.roleMode == 'template'" class="st__preview">
      <li v-for="r in templateRoles" :key="r.role_code">
        <span class="st__role">{{ en ? r.name_en : r.name_la }}</span>
        <span class="st__code">{{ r.role_code }}</span>
        <span v-if="r.is_default" class="st__tag">{{ $t("defaultRole") }}</span>
      </li>
    </ul>

    <p class="st__label st__label--gap">{{ $t("systemManagers") }}</p>
    <ul v-if="model.managers.length" class="st__people">
      <li v-for="(m, i) in model.managers" :key="m.USER_NAME" class="st__person">
        <div class="st__person-text">
          <span class="st__role">{{ m.name || m.USER_NAME }}</span>
          <span class="st__code">{{ m.USER_NAME }}</span>
        </div>
        <v-btn-toggle
          v-model="m.type"
          mandatory
          density="compact"
          rounded="lg"
          variant="outlined"
          divided
          class="st__type"
          :aria-label="$t('managerTypeOf', { name: m.name || m.USER_NAME })"
        >
          <v-btn v-for="mt in managerTypes" :key="mt.CODE" :value="mt.CODE" size="small" class="text-none">
            {{ mt.TEXT }}
          </v-btn>
        </v-btn-toggle>
        <v-btn
          icon=""
          variant="text"
          size="small"
          :aria-label="$t('removeManager', { name: m.name || m.USER_NAME })"
          @click="model.managers.splice(i, 1)"
        >
          <Icon name="material-symbols:close-rounded" size="1.15rem" />
        </v-btn>
      </li>
    </ul>
    <p v-else class="st__muted">{{ $t("noManagersYet") }}</p>
    <v-autocomplete
      v-model="adding"
      :items="employeeItems"
      :label="$t('addManager')"
      :custom-filter="matchEmployee"
      variant="outlined"
      density="comfortable"
      rounded="lg"
      color="primary"
      hide-details
      class="mt-2"
      @update:model-value="onAdd"
    />
  </fieldset>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

export type StarterManager = { USER_NAME: string; name: string; type: string };
export type StarterSetup = {
  roleMode: "none" | "template" | "copy";
  sourceId: string | null;
  roleCodes: string[];
  managers: StarterManager[];
};

const props = defineProps<{ systems: ProjectListModel[] }>();
const model = defineModel<StarterSetup>({ required: true });

const { t, locale } = useI18n();
const employeeStore = useEmployeeStore();
const projectStore = useProjectStore();

const en = computed(() => locale.value == "en");
const modes = computed(() => [
  { value: "none", title: t("starterRolesNone") },
  { value: "template", title: t("starterRolesTemplate") },
  { value: "copy", title: t("starterRolesCopy") },
]);
const managerTypes = computed(() => projectStore.getProjectManagerType);
const sourceItems = computed(() =>
  props.systems.map((p) => ({ value: p.PRO_ID, title: `${en.value ? p.PRO_NAME_EN || p.PRO_NAME_LA : p.PRO_NAME_LA} · ${p.PRO_ID}` }))
);
const roleName = (r: RoleModel) => (en.value ? r.ROLE_NAME_EN || r.ROLE_NAME_LA : r.ROLE_NAME_LA);

// Admin + User: names in both languages whatever language the page shows
const templateRoles = computed<StarterRole[]>(() => [
  { name_la: t("starterRoleAdmin", {}, { locale: "la" }), name_en: t("starterRoleAdmin", {}, { locale: "en" }), role_code: "ADMIN", order: 1, is_default: 0 },
  { name_la: t("starterRoleUser", {}, { locale: "la" }), name_en: t("starterRoleUser", {}, { locale: "en" }), role_code: "USER", order: 2, is_default: 1 },
]);

// Roles of the chosen system; all ticked at first
const sourceRoles = ref<RoleModel[]>([]);
const loadingRoles = ref(false);
watch(
  () => model.value.sourceId,
  async (id) => {
    sourceRoles.value = [];
    model.value.roleCodes = [];
    if (!id) return;
    loadingRoles.value = true;
    const result: ResponseModel = await roleService.list({ project_id: id });
    if (model.value.sourceId != id) return;
    loadingRoles.value = false;
    sourceRoles.value = dataOf<RoleModel>(result).sort((a, b) => (Number(a.ROLE_ORDER) || 0) - (Number(b.ROLE_ORDER) || 0));
    model.value.roleCodes = sourceRoles.value.map((r) => r.ROLE_CODE);
  }
);

// The roles to create, in order (read by the page when it saves)
const rolesToCreate = (): StarterRole[] => {
  if (model.value.roleMode == "template") return templateRoles.value;
  if (model.value.roleMode == "copy") {
    const want = new Set(model.value.roleCodes);
    return copyRoles(sourceRoles.value.filter((r) => want.has(r.ROLE_CODE)));
  }
  return [];
};
defineExpose({ rolesToCreate });

// ---- Managers ----
const personOf = (e: { FULL_NAME_LA?: string; FULL_NAME_EN?: string }) => (en.value ? e.FULL_NAME_EN || e.FULL_NAME_LA : e.FULL_NAME_LA) ?? "";
const employeeItems = computed(() => {
  const taken = new Set(model.value.managers.map((m) => m.USER_NAME.toUpperCase()));
  return employeeStore.getEmployeeList
    .filter((e) => !taken.has(String(e.USER_NAME).toUpperCase()))
    .map((e) => ({ value: e.USER_NAME, title: `${e.USER_NAME} · ${personOf(e)}`, raw: e }));
});
const matchEmployee = (_value: string, query: string, item: any) => {
  const q = (query ?? "").trim().toLowerCase();
  const e = item?.raw?.raw ?? {};
  return [e.USER_NAME, e.FULL_NAME_LA, e.FULL_NAME_EN].some((v: string) => (v ?? "").toLowerCase().includes(q));
};
const adding = ref<string | null>(null);
const onAdd = async (userName: string | null) => {
  if (!userName) return;
  const e = employeeStore.getEmployeeList.find((x) => x.USER_NAME == userName);
  model.value.managers.push({ USER_NAME: userName, name: e ? personOf(e) : "", type: "D" });
  await nextTick();
  adding.value = null;
};

onMounted(async () => {
  if (employeeStore.getEmployeeList.length == 0) await employeeStore.acGetEmployeeList({});
  // Names of managers added before the list came (the person creating the system)
  for (const m of model.value.managers) {
    if (m.name) continue;
    const e = employeeStore.getEmployeeList.find((x) => String(x.USER_NAME).toUpperCase() == m.USER_NAME.toUpperCase());
    if (e) m.name = personOf(e);
  }
});
</script>

<style scoped>
.st {
  border: 0;
  margin: 0;
  padding: 22px 24px 16px;
  border-top: 1px solid var(--color-line);
}
.st__title {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text-strong);
}
.st__sub {
  margin: 2px 0 14px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.st__label {
  margin: 4px 0 6px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.st__label--gap {
  margin-top: 18px;
}
.st-chip {
  margin: 0 6px 6px 0 !important;
  border-color: var(--color-line-strong) !important;
  border-radius: 8px !important;
  color: var(--color-text-strong) !important;
}
.st-chip--on {
  border-color: var(--color-primary) !important;
  background: color-mix(in srgb, var(--color-primary) 8%, transparent) !important;
  color: var(--color-primary-dark) !important;
  font-weight: 600;
}
.st__muted {
  margin-top: 8px;
  color: var(--color-text-subtle);
}
.st__roles {
  margin-top: 8px;
  padding: 4px 8px;
  border: 1px solid var(--color-line);
  border-radius: 8px;
}
.st__preview {
  list-style: none;
  margin-top: 4px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.st__preview li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.st__role {
  color: var(--color-text-strong);
}
.st__code {
  margin-left: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: var(--color-text-subtle);
}
.st__preview .st__code {
  margin-left: 0;
}
.st__tag {
  margin-left: 8px;
  padding: 0 6px;
  border: 1px solid var(--color-line-strong);
  border-radius: 6px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.st__preview .st__tag {
  margin-left: 0;
}
.st__note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--color-surface-page);
  font-size: 13px;
  color: var(--color-text-subtle);
}
.st__people {
  list-style: none;
  border: 1px solid var(--color-line);
  border-radius: 8px;
}
.st__person {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  padding: 8px 8px 8px 12px;
}
.st__person + .st__person {
  border-top: 1px solid var(--color-line);
}
.st__person-text {
  flex: 1 1 180px;
  min-width: 0;
}
.st__person-text .st__code {
  margin-left: 0;
  display: block;
}
.st__type :deep(.v-btn) {
  border-color: var(--color-line-strong);
}
.st__type :deep(.v-btn--active) {
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
  color: var(--color-primary-dark);
}
@media (max-width: 599px) {
  .st {
    padding-left: 16px;
    padding-right: 16px;
  }
}
</style>
