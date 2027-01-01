<template>
  <!-- Logins by weekday and hour: one hue, light to dark. Hover a cell for its number. -->
  <div class="hm" role="table" :aria-label="$t('usageBusyHours')">
    <div class="hm__scroll">
      <div class="hm__grid" role="rowgroup">
        <div class="hm__row hm__row--head" role="row">
          <span class="hm__day" role="columnheader" />
          <span v-for="h in 24" :key="h" class="hm__hour" role="columnheader">{{ (h - 1) % 3 == 0 ? pad(h - 1) : "" }}</span>
        </div>
        <div v-for="(row, d) in grid.grid" :key="d" class="hm__row" role="row">
          <span class="hm__day" role="rowheader">{{ $t("weekdayShort." + d) }}</span>
          <span
            v-for="(v, h) in row"
            :key="h"
            role="cell"
            tabindex="0"
            :class="['hm__cell', 'hm__cell--' + heatLevel(v, grid.max)]"
            :aria-label="$t('usageCellLabel', { day: $t('weekday.' + d), hour: pad(h) + ':00', n: v })"
            @mouseenter="tip = { d, h, v }"
            @focus="tip = { d, h, v }"
            @mouseleave="tip = null"
            @blur="tip = null"
          />
        </div>
      </div>
    </div>
    <div class="hm__foot">
      <p class="hm__tip" aria-live="polite">
        <template v-if="tip">
          <strong>{{ $t("weekday." + tip.d) }} {{ pad(tip.h) }}:00–{{ pad(tip.h) }}:59</strong>
          · {{ $t("usageLoginsN", { n: tip.v }, tip.v) }}
        </template>
        <template v-else-if="busiest">
          {{ $t("usageBusiest", { day: $t("weekday." + busiest.dow), hour: pad(busiest.hour) + ":00" }) }}
        </template>
      </p>
      <span class="hm__legend" aria-hidden="true">
        {{ $t("less") }}
        <span v-for="l in 5" :key="l" :class="['hm__cell', 'hm__cell--' + (l - 1)]" />
        {{ $t("more") }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ hours: UsageHour[] }>();
const grid = computed(() => hourGrid(props.hours));
const busiest = computed(() => busiestHour(props.hours));
const tip = ref<{ d: number; h: number; v: number } | null>(null);
const pad = (n: number) => String(n).padStart(2, "0");
</script>

<style scoped>
.hm__scroll {
  overflow-x: auto;
}
.hm__grid {
  display: grid;
  gap: 3px;
  min-width: 560px;
}
.hm__row {
  display: grid;
  grid-template-columns: 44px repeat(24, minmax(14px, 1fr));
  gap: 3px;
  align-items: center;
}
.hm__day,
.hm__hour {
  font-size: 11px;
  color: var(--color-text-subtle);
  font-variant-numeric: tabular-nums;
}
.hm__hour {
  text-align: left;
}
.hm__cell {
  display: block;
  height: 20px;
  border-radius: 4px;
  outline: none;
}
.hm__cell:focus-visible,
.hm__cell:hover {
  box-shadow: 0 0 0 2px var(--color-text-strong);
}
.hm__cell--0 {
  background: color-mix(in srgb, var(--color-line) 60%, transparent);
}
.hm__cell--1 {
  background: color-mix(in srgb, var(--color-primary) 22%, var(--color-surface));
}
.hm__cell--2 {
  background: color-mix(in srgb, var(--color-primary) 45%, var(--color-surface));
}
.hm__cell--3 {
  background: color-mix(in srgb, var(--color-primary) 72%, var(--color-surface));
}
.hm__cell--4 {
  background: var(--color-primary-dark);
}
/* On the dark surface "more" is lighter, not darker */
:root[data-theme="dark"] .hm__cell--1 {
  background: color-mix(in srgb, var(--color-primary) 30%, var(--color-surface));
}
:root[data-theme="dark"] .hm__cell--2 {
  background: color-mix(in srgb, var(--color-primary) 55%, var(--color-surface));
}
:root[data-theme="dark"] .hm__cell--3 {
  background: var(--color-primary);
}
:root[data-theme="dark"] .hm__cell--4 {
  background: color-mix(in srgb, var(--color-primary) 55%, white);
}
.hm__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
}
.hm__tip {
  min-height: 1.5em;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.hm__tip strong {
  color: var(--color-text-strong);
}
.hm__legend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--color-text-subtle);
}
.hm__legend .hm__cell {
  width: 14px;
  height: 14px;
  box-shadow: none;
}
</style>
