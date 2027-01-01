<template>
  <!-- One change from the history: who, when, what, and the old and new values -->
  <li class="au-entry">
    <div class="au-entry__head">
      <span :class="['au-action', 'au-action--' + log.ACTION.toLowerCase()]">
        {{ te('auditAction.' + log.ACTION) ? $t('auditAction.' + log.ACTION) : log.ACTION }}
      </span>
      <span class="au-entity">{{ te('auditEntity.' + log.ENTITY) ? $t('auditEntity.' + log.ENTITY) : log.ENTITY }}</span>
      <span v-if="log.TARGET" class="au-target">{{ log.TARGET }}</span>
      <span v-if="systemName" class="au-system">{{ systemName }}</span>
      <span class="au-at">{{ log.CREATED_AT }}</span>
    </div>

    <ul class="au-changes">
      <li v-for="c in shown" :key="c.kind + c.key" :class="['au-change', 'au-change--' + c.kind]">
        <span class="au-change__mark" :aria-label="$t('auditKind.' + c.kind)">
          <Icon :name="ICONS[c.kind]" size="0.95rem" />
        </span>
        <span class="au-change__body">
          <span class="au-change__label">{{ c.label }}</span>
          <span v-for="f in c.fields" :key="f.field" class="au-field">
            <span class="au-field__name">{{ fieldName(f.field) }}</span>
            <template v-if="c.kind == 'changed'">
              <span class="au-field__old">{{ auditValue(f.before) }}</span>
              <Icon name="material-symbols:arrow-forward-rounded" size="0.85rem" class="au-field__arrow" />
              <span class="au-field__new">{{ auditValue(f.after) }}</span>
            </template>
            <span v-else class="au-field__value">{{ auditValue(c.kind == 'added' ? f.after : f.before) }}</span>
          </span>
        </span>
      </li>
      <li v-if="changes.length > LIMIT" class="au-change au-change--toggle">
        <v-btn variant="text" size="small" rounded="lg" color="primary" class="text-none" @click="open = !open">
          {{ open ? $t("showLess") : $t("showAllChanges", { n: changes.length }) }}
        </v-btn>
      </li>
      <li v-if="more > 0" class="au-change au-change--more">{{ $t("auditMore", { n: more }) }}</li>
    </ul>

    <p class="au-by">
      <Icon name="material-symbols:person-outline-rounded" size="0.95rem" />
      <span>{{ byName }}</span>
      <span v-if="byName != log.ACTION_BY && log.ACTION_BY" class="au-code">{{ log.ACTION_BY }}</span>
      <span v-if="log.IP_ADDRESS" class="au-code">{{ log.IP_ADDRESS }}</span>
    </p>
  </li>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const LIMIT = 6;
const ICONS = {
  added: "material-symbols:add-rounded",
  removed: "material-symbols:remove-rounded",
  changed: "material-symbols:edit-outline-rounded",
};

const props = defineProps<{ log: AuditLogModel; systemName?: string }>();
const { t, te, locale } = useI18n();

const open = ref(false);
const changes = computed(() => auditChanges(props.log));
const shown = computed(() => (open.value ? changes.value : changes.value.slice(0, LIMIT)));
const more = computed(() => auditMore(props.log));
const byName = computed(
  () => (locale.value == "en" ? props.log.ACTION_BY_EN || props.log.ACTION_BY_LA : props.log.ACTION_BY_LA) || props.log.ACTION_BY || "—"
);
const fieldName = (f: string) => (te("auditField." + f) ? t("auditField." + f) : f);
</script>

<style scoped>
.au-entry {
  padding: 14px 18px;
}
.au-entry + .au-entry {
  border-top: 1px solid var(--color-line);
}
.au-entry__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
}
.au-action {
  padding: 1px 8px;
  border-radius: 6px;
  font-size: var(--font-size-small);
  font-weight: 600;
  border: 1px solid currentColor;
}
.au-action--insert {
  color: rgb(var(--v-theme-success));
}
.au-action--update {
  color: var(--color-primary-dark);
}
.au-action--delete {
  color: rgb(var(--v-theme-error));
}
.au-entity {
  color: var(--color-text-subtle);
}
.au-target {
  font-weight: 600;
  color: var(--color-text-strong);
  overflow-wrap: anywhere;
}
.au-system {
  padding: 1px 7px;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  font-size: var(--font-size-small);
  color: var(--color-text-strong);
}
.au-at {
  margin-left: auto;
  font-size: var(--font-size-small);
  font-variant-numeric: tabular-nums;
  color: var(--color-text-subtle);
  white-space: nowrap;
}

.au-changes {
  list-style: none;
  margin-top: 8px;
}
.au-change {
  display: flex;
  gap: 8px;
  padding: 3px 0;
}
.au-change__mark {
  display: grid;
  place-items: center;
  flex: 0 0 20px;
  height: 20px;
  margin-top: 1px;
  border-radius: 6px;
}
.au-change--added .au-change__mark {
  background: rgb(var(--v-theme-success), 0.12);
  color: rgb(var(--v-theme-success));
}
.au-change--removed .au-change__mark {
  background: rgb(var(--v-theme-error), 0.1);
  color: rgb(var(--v-theme-error));
}
.au-change--changed .au-change__mark {
  background: color-mix(in srgb, var(--color-primary) 10%, transparent);
  color: var(--color-primary-dark);
}
.au-change__body {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 12px;
  min-width: 0;
}
.au-change__label {
  font-weight: 600;
  color: var(--color-text-strong);
}
.au-change--removed .au-change__label {
  text-decoration: line-through;
  text-decoration-color: rgb(var(--v-theme-error), 0.6);
}
.au-field {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.au-field__name::after {
  content: ":";
}
.au-field__old {
  text-decoration: line-through;
  color: var(--color-text-subtle);
  overflow-wrap: anywhere;
}
.au-field__arrow {
  color: var(--color-text-subtle);
}
.au-field__new,
.au-field__value {
  color: var(--color-text-strong);
  overflow-wrap: anywhere;
}
.au-change--toggle,
.au-change--more {
  padding-left: 28px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.au-change--toggle :deep(.v-btn) {
  margin-left: -8px;
}

.au-by {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  margin-top: 8px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.au-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 599px) {
  .au-entry {
    padding: 12px 14px;
  }
  .au-at {
    width: 100%;
    margin-left: 0;
  }
}
</style>
