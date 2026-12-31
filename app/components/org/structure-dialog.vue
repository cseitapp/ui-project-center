<template>
  <!-- The employees in the selected employee's reporting line; the selected one is marked -->
  <v-dialog v-model="open" max-width="760" scrollable :fullscreen="phone">
    <v-card rounded="lg" class="line-dialog">
      <header class="line-dialog__head">
        <div class="line-dialog__heading">
          <h2 class="line-dialog__title">{{ $t("orgStructureCount", { n: props.employees.length }) }}</h2>
          <p v-if="props.subtitle" class="line-dialog__sub">{{ props.subtitle }}</p>
        </div>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <v-card-text class="line-dialog__body">
        <p v-if="props.employees.length == 0" class="line-dialog__empty">{{ $t("NoData") }}</p>
        <ul v-else class="line-dialog__list">
          <li
            v-for="emp in props.employees"
            :key="emp.USER_NAME"
            :class="['line-dialog__row', { 'line-dialog__row--current': isCurrent(emp) }]"
          >
            <base-avatar :picture="emp?.PICTURE" size="40" />
            <div class="line-dialog__text">
              <span class="line-dialog__name">
                {{ nameOf(emp) }}
                <span v-if="isCurrent(emp)" class="line-dialog__tag">{{ $t("thisPerson") }}</span>
              </span>
              <span class="line-dialog__meta">
                <span class="line-dialog__code">{{ emp.USER_NAME }}</span>
                <template v-for="part in [emp.POS_NAME, emp.POS_DESC].filter(Boolean)" :key="part"> · {{ part }}</template>
              </span>
            </div>
            <div class="line-dialog__place">
              <span>{{ emp.TEAM_NAME }}</span>
              <span class="line-dialog__meta">{{ [emp.SEC_NAME, emp.BR_NAME].filter(Boolean).join(" · ") }}</span>
            </div>
          </li>
        </ul>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";

const open = defineModel<boolean>();
const props = defineProps<{ employees: EmployeeModel[]; current?: string; subtitle?: string }>();
const { locale } = useI18n();
const { xs: phone } = useDisplay();

const nameOf = (e: EmployeeModel) => (locale.value == "en" ? e.FULL_NAME_EN || e.FULL_NAME_LA : e.FULL_NAME_LA);
const isCurrent = (e: EmployeeModel) => e.USER_NAME?.toUpperCase() == props.current?.toUpperCase();
</script>

<style scoped>
.line-dialog__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 12px 24px;
  border-bottom: 1px solid var(--color-line);
}
.line-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.line-dialog__sub {
  color: var(--color-text-subtle);
}
.line-dialog__body {
  padding: 16px 24px !important;
}
.line-dialog__empty {
  padding: 48px 16px;
  text-align: center;
  color: var(--color-text-subtle);
}
.line-dialog__list {
  list-style: none;
  border: 1px solid var(--color-line);
  border-radius: 8px;
  overflow: hidden;
}
.line-dialog__row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
}
.line-dialog__row + .line-dialog__row {
  border-top: 1px solid var(--color-line);
}
.line-dialog__row--current {
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
}
.line-dialog__text {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
}
.line-dialog__name {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.line-dialog__tag {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 6px;
  border-radius: 6px;
  background: var(--color-primary);
  color: rgb(var(--v-theme-on-primary));
  font-size: 12px;
  font-weight: 600;
}
.line-dialog__meta {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.line-dialog__code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
}
.line-dialog__place {
  display: flex;
  flex-direction: column;
  flex: 0 1 260px;
  min-width: 0;
  text-align: right;
}

@media (max-width: 599px) {
  .line-dialog__head {
    padding: 12px 8px 8px 16px;
  }
  .line-dialog__body {
    padding: 12px 16px !important;
  }
  .line-dialog__row {
    flex-wrap: wrap;
  }
  .line-dialog__place {
    flex: 1 1 100%;
    padding-left: 52px;
    text-align: left;
  }
}
</style>
