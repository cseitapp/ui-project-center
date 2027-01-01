<template>
  <!-- One measure per day as bars on one axis. Hover (or focus) a day for its numbers. -->
  <div ref="box" class="dc" @mouseleave="hover = -1">
    <svg v-if="width > 0" :width="width" :height="HEIGHT" role="img" :aria-label="label" class="dc__svg">
      <g class="dc__grid">
        <template v-for="t in scale.ticks" :key="t">
          <line :x1="LEFT" :x2="width - RIGHT" :y1="y(t)" :y2="y(t)" />
          <text :x="LEFT - 8" :y="y(t)" dy="0.32em" text-anchor="end">{{ fmt(t) }}</text>
        </template>
      </g>
      <g>
        <template v-for="(d, i) in days" :key="d.USAGE_DATE">
          <!-- Hit target: the whole column -->
          <rect
            :x="x(i)"
            :y="TOP"
            :width="step"
            :height="plotH"
            class="dc__hit"
            :class="{ 'dc__hit--on': hover == i }"
            @mouseenter="hover = i"
          />
          <path v-if="value(d) != null && value(d)! > 0" :d="bar(i, value(d)!)" class="dc__bar" :class="{ 'dc__bar--on': hover == i }" />
          <!-- Not known: a dashed stub on the baseline -->
          <line
            v-else-if="value(d) == null"
            :x1="x(i) + gap"
            :x2="x(i) + step - gap"
            :y1="TOP + plotH - 1"
            :y2="TOP + plotH - 1"
            class="dc__unknown"
          />
        </template>
      </g>
      <g class="dc__axis">
        <text
          v-for="i in labelIdx"
          :key="'l' + i"
          :x="x(i) + step / 2"
          :y="HEIGHT - 6"
          text-anchor="middle"
        >
          {{ shortDate(days[i]!.USAGE_DATE) }}
        </text>
      </g>
    </svg>

    <div
      v-if="hover >= 0 && days[hover]"
      class="dc__tip"
      :style="{ left: tipLeft + 'px' }"
      role="status"
    >
      <p class="dc__tip-date">{{ longDate(days[hover]!.USAGE_DATE) }}{{ hover == days.length - 1 ? " · " + $t("today") : "" }}</p>
      <p v-for="m in USAGE_METRICS" :key="m" :class="['dc__tip-row', { 'dc__tip-row--on': m == metric }]">
        <span>{{ $t("usageMetric." + m) }}</span>
        <strong>{{ days[hover]![m] == null ? $t("notKnown") : fmt(days[hover]![m] as number) }}</strong>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ days: UsageDay[]; metric: UsageMetric; label: string }>();

const HEIGHT = 240;
const TOP = 12;
const BOTTOM = 26;
const LEFT = 44;
const RIGHT = 8;

const box = ref<HTMLElement>();
const width = ref(0);
const hover = ref(-1);
let observer: ResizeObserver | undefined;
onMounted(() => {
  observer = new ResizeObserver(([e]) => (width.value = Math.floor(e!.contentRect.width)));
  if (box.value) observer.observe(box.value);
});
onBeforeUnmount(() => observer?.disconnect());

const plotH = HEIGHT - TOP - BOTTOM;
const value = (d: UsageDay) => (d[props.metric] == null ? null : Number(d[props.metric]));
const scale = computed(() => niceScale(Math.max(0, ...props.days.map((d) => value(d) ?? 0))));
const step = computed(() => (width.value - LEFT - RIGHT) / Math.max(1, props.days.length));
// A 2px surface gap between bars, less when they are thin
const gap = computed(() => (step.value > 8 ? 1 : step.value > 4 ? 0.5 : 0));
const x = (i: number) => LEFT + i * step.value;
const y = (v: number) => TOP + plotH - (v / scale.value.max) * plotH;
// Rounded top (4px, or less on thin bars), square on the baseline
const bar = (i: number, v: number) => {
  const x0 = x(i) + gap.value;
  const w = Math.max(1, step.value - gap.value * 2);
  const top = y(v);
  const base = TOP + plotH;
  const r = Math.min(4, w / 2, base - top);
  return `M${x0},${base}V${top + r}Q${x0},${top} ${x0 + r},${top}H${x0 + w - r}Q${x0 + w},${top} ${x0 + w},${top + r}V${base}Z`;
};
// About one label per 64px, always the last day
const labelIdx = computed(() => {
  const n = props.days.length;
  const every = Math.max(1, Math.ceil(64 / Math.max(1, step.value)));
  const out: number[] = [];
  for (let i = n - 1; i >= 0; i -= every) out.unshift(i);
  return out;
});
const tipLeft = computed(() => {
  const center = x(hover.value) + step.value / 2;
  return Math.min(Math.max(center - 90, 0), Math.max(0, width.value - 180));
});
const fmt = (n: number) => n.toLocaleString("en-US");
</script>

<style scoped>
.dc {
  position: relative;
  width: 100%;
  min-height: 240px;
}
.dc__svg {
  display: block;
  overflow: visible;
}
.dc__grid line {
  stroke: var(--color-line);
  stroke-width: 1;
}
.dc__grid text,
.dc__axis text {
  fill: var(--color-text-subtle);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.dc__hit {
  fill: transparent;
}
.dc__hit--on {
  fill: color-mix(in srgb, var(--color-text-subtle) 8%, transparent);
}
.dc__bar {
  fill: var(--color-primary);
}
.dc__bar--on {
  fill: var(--color-primary-dark);
}
:root[data-theme="dark"] .dc__bar--on {
  fill: color-mix(in srgb, var(--color-primary) 60%, white);
}
.dc__bar {
  pointer-events: none;
}
.dc__unknown {
  stroke: var(--color-line-strong);
  stroke-width: 2;
  stroke-dasharray: 2 2;
}
.dc__tip {
  position: absolute;
  top: 0;
  width: 180px;
  padding: 8px 10px;
  border: 1px solid var(--color-line);
  border-radius: 8px;
  background: var(--color-surface);
  box-shadow: 0 4px 14px rgb(0 0 0 / 0.12);
  pointer-events: none;
  font-size: var(--font-size-small);
  z-index: 2;
}
.dc__tip-date {
  margin-bottom: 4px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.dc__tip-row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  color: var(--color-text-subtle);
}
.dc__tip-row strong {
  font-variant-numeric: tabular-nums;
  color: var(--color-text-strong);
}
.dc__tip-row--on span {
  color: var(--color-text-strong);
  font-weight: 600;
}
</style>
