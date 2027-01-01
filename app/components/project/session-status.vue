<template>
  <!-- Status of one session, and why it ended -->
  <span class="sst">
    <span :class="['sst__tag', 'sst__tag--' + props.item.SESSION_STATUS, { 'sst__tag--alert': reuse }]">
      {{ reuse ? $t("reasonTokenReuse") : $t("sessionStatus." + props.item.SESSION_STATUS) }}
    </span>
    <span v-if="props.item.ONLINE" class="sst__online">
      <span class="sst__dot" aria-hidden="true" />{{ $t("onlineNow") }}
    </span>
    <span v-if="why" class="sst__why">{{ why }}</span>
  </span>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ item: SessionModel }>();
const { t, te } = useI18n();

const reuse = computed(() => isTokenReuse(props.item.REVOKE_REASON));
const why = computed(() => {
  const s = props.item;
  if (s.SESSION_STATUS == "A" || reuse.value) return "";
  const r = sessionReason(s.REVOKE_REASON);
  // "Expired" says the same as the tag; SYSTEM is not a person
  const label = r.key == "reasonExpired" ? "" : r.key && te(r.key) ? t(r.key) : "";
  const text = [label, r.note].filter(Boolean).join(": ");
  return [text, s.REVOKED_BY == "SYSTEM" ? "" : s.REVOKED_BY].filter(Boolean).join(" · ");
});
</script>

<style scoped>
.sst {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}
.sst__why {
  max-width: 260px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
  overflow-wrap: anywhere;
}
.sst__tag {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border: 1px solid var(--color-line-strong);
  border-radius: 6px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
  white-space: nowrap;
}
.sst__tag--A {
  border-color: var(--color-primary);
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
  color: var(--color-primary-dark);
  font-weight: 600;
}
.sst__online {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--font-size-small);
  font-weight: 600;
  color: rgb(var(--v-theme-success));
}
.sst__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgb(var(--v-theme-success));
  box-shadow: 0 0 0 3px rgb(var(--v-theme-success), 0.18);
}
.sst__tag--alert {
  border-color: rgb(var(--v-theme-error), 0.5);
  background: rgb(var(--v-theme-error), 0.08);
  color: rgb(var(--v-theme-error));
  font-weight: 600;
}
</style>
