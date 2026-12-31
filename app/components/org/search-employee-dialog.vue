<template>
  <!--
    Finds employees by ID (several separated by commas).
    mode "open": choose a person to open; people in `marked` already have access.
    mode "pick": add a person to the list; people in `marked` are already added.
  -->
  <v-dialog v-model="open" max-width="720" scrollable :fullscreen="phone">
    <v-card rounded="lg" class="emp-search">
      <header class="emp-search__head">
        <h2 class="emp-search__title">{{ props.title }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>

      <form class="emp-search__bar" @submit.prevent="onSearch">
        <v-text-field
          v-model.trim="txtSearch"
          class="emp-search__field"
          :label="$t('employeeId')"
          placeholder="CSE000, CSE001"
          :hint="$t('searchByIdHint')"
          persistent-hint
          variant="outlined"
          density="compact"
          rounded="lg"
          color="primary"
          clearable
          autofocus
        />
        <v-btn type="submit" color="primary" variant="flat" rounded="lg" height="40" class="text-none">
          <Icon name="material-symbols:search-rounded" size="1.2rem" class="emp-search__btn-icon mr-1" />
          {{ $t("Search") }}
        </v-btn>
      </form>

      <v-card-text class="emp-search__body">
        <div v-if="!searched" class="emp-search__start">
          <Icon name="material-symbols:person-search-outline-rounded" size="2.5rem" class="emp-search__start-icon" />
          <p>{{ $t("searchByIdHint") }}</p>
        </div>
        <p v-else-if="employees.length == 0" class="emp-search__empty">{{ $t("noEmployeeFound") }}</p>
        <template v-else>
          <p class="emp-search__count">{{ $t("employeeCount", { n: employees.length }) }}</p>
          <ul class="emp-search__list">
            <li v-for="emp in employees" :key="emp.USER_NAME" class="emp-search__row">
              <base-avatar :picture="emp.PICTURE" size="40" />
              <div class="emp-search__text">
                <span class="emp-search__name">{{ nameOf(emp) }}</span>
                <span class="emp-search__meta">
                  <span class="emp-search__code">{{ emp.USER_NAME }}</span>
                  <template v-for="part in placeOf(emp)" :key="part"> · {{ part }}</template>
                </span>
              </div>
              <span v-if="props.mode == 'pick' && isMarked(emp)" class="emp-search__tag">{{ $t("added") }}</span>
              <template v-else>
                <span v-if="isMarked(emp)" class="emp-search__tag">{{ $t("hasAccess") }}</span>
                <v-btn variant="outlined" size="small" rounded="lg" class="text-none emp-search__neutral" @click="emit('select', emp)">
                  <Icon
                    :name="props.mode == 'pick' ? 'material-symbols:add-rounded' : 'material-symbols:arrow-forward-rounded'"
                    size="1.1rem"
                    class="mr-1"
                  />
                  {{ props.mode == "pick" ? $t("addItem") : $t("openEmployee") }}
                </v-btn>
              </template>
            </li>
          </ul>
        </template>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const open = defineModel<boolean>();
const props = withDefaults(defineProps<{ title: string; mode?: "open" | "pick"; marked?: string[] }>(), {
  mode: "open",
  marked: () => [],
});
const emit = defineEmits<{ select: [employee: EmployeeModel] }>();

const nuxtApp: any = useNuxtApp();
const { locale } = useI18n();
const { xs: phone } = useDisplay();
const employeeStore = useEmployeeStore();

const txtSearch = ref("");
const employees = ref<EmployeeModel[]>([]);
const searched = ref(false);

const en = computed(() => locale.value == "en");
const nameOf = (e: EmployeeModel) => (en.value ? e.FULL_NAME_EN || e.FULL_NAME_LA : e.FULL_NAME_LA);
const placeOf = (e: any) =>
  [en.value ? e.POS_NAME_EN || e.POS_NAME : e.POS_NAME, e.TEAM_NAME, en.value ? e.BR_NAME_EN || e.BR_NAME : e.BR_NAME].filter(Boolean);
const isMarked = (e: EmployeeModel) => props.marked.some((u) => u.toLowerCase() == e.USER_NAME.toLowerCase());

// Starts clean each time it opens
watch(open, (v) => {
  if (!v) return;
  txtSearch.value = "";
  employees.value = [];
  searched.value = false;
});

const onSearch = async () => {
  if (!txtSearch.value) return;
  nuxtApp.$openLoading();
  await employeeStore.acGetEmployeeList({ user: txtSearch.value.replace(/\s+/g, "") });
  employees.value = employeeStore.getEmployeeList;
  searched.value = true;
  nuxtApp.$closeLoading();
};
</script>

<style scoped>
.emp-search__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 8px 24px;
}
.emp-search__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.emp-search__bar {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 8px 24px 16px;
  border-bottom: 1px solid var(--color-line);
}
.emp-search__field {
  flex: 1 1 auto;
}
.emp-search__btn-icon {
  color: inherit;
}
.emp-search__body {
  min-height: 280px;
  padding: 16px 24px !important;
}
.emp-search__start {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 56px 16px;
  color: var(--color-text-subtle);
  text-align: center;
}
.emp-search__start-icon {
  color: var(--color-line-strong);
}
.emp-search__empty {
  padding: 48px 16px;
  text-align: center;
  color: var(--color-text-subtle);
}
.emp-search__count {
  margin-bottom: 8px;
  color: var(--color-text-subtle);
  font-size: var(--font-size-small);
}
.emp-search__list {
  list-style: none;
  border: 1px solid var(--color-line);
  border-radius: 8px;
}
.emp-search__row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
}
.emp-search__row + .emp-search__row {
  border-top: 1px solid var(--color-line);
}
.emp-search__text {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
}
.emp-search__name {
  font-weight: 600;
  color: var(--color-text-strong);
}
.emp-search__meta {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.emp-search__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
}
.emp-search__tag {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
  color: var(--color-primary-dark);
  font-size: var(--font-size-small);
  font-weight: 600;
  white-space: nowrap;
}
.emp-search__neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
  flex: 0 0 auto;
}

@media (max-width: 599px) {
  .emp-search__head {
    padding: 12px 8px 4px 16px;
  }
  .emp-search__bar {
    flex-wrap: wrap;
    padding: 8px 16px 12px;
  }
  .emp-search__bar > .v-btn {
    flex: 1 1 100%;
  }
  .emp-search__body {
    padding: 12px 16px !important;
  }
  .emp-search__row {
    flex-wrap: wrap;
  }
}
</style>
