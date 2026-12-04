<script setup lang="ts">
import { computed } from 'vue'
import { useCountUp } from '~/composables/useCountUp'

export interface StatItem {
  label: string
  value: number
  suffix?: string
  description?: string
}

const props = defineProps<{
  item: StatItem
}>()

const { el, display } = useCountUp(props.item.value)

const formatNumber = (n: number) => new Intl.NumberFormat('id-ID').format(n)

const formatted = computed(() => formatNumber(display.value))

const ariaLabel = computed(() => {
  const base = formatNumber(props.item.value)
  return props.item.suffix === '+' ? `${base} lebih` : base
})
</script>

<template>
  <div class="stat-cell" ref="el">
    <dt class="stat-label">{{ item.label }}</dt>
    <dd class="stat-body">
      <span class="stat-value" :aria-label="ariaLabel">
        <span aria-hidden="true">{{ formatted }}</span>
        <sup v-if="item.suffix" class="stat-suffix" aria-hidden="true">{{ item.suffix }}</sup>
      </span>
      <span v-if="item.description" class="stat-desc">{{ item.description }}</span>
    </dd>
  </div>
</template>

<style scoped>
.stat-cell {
  position: relative;
  margin: 0;
  padding: 44px 32px 48px;
  min-width: 0;
  background: transparent;
  transition: background 0.3s ease;
}

.stat-cell::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--stat-accent, var(--brand-accent, #ea5501));
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.3s ease;
  pointer-events: none;
}

.stat-cell:hover,
.stat-cell:focus-within {
  background: rgba(255, 255, 255, 0.55);
}

.stat-cell:hover::before,
.stat-cell:focus-within::before {
  transform: scaleX(1);
}

.stat-label {
  margin: 0 0 12px;
  font-size: var(--fs-meta);
  font-weight: var(--fw-semibold);
  letter-spacing: var(--ls-caps);
  text-transform: uppercase;
  color: var(--stat-muted, #8a8f9c);
}

.stat-body {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.stat-value {
  font-size: var(--fs-stat);
  font-weight: var(--fw-semibold);
  letter-spacing: -0.04em;
  line-height: var(--lh-tight);
  color: var(--stat-ink, #1b2134);
  font-variant-numeric: tabular-nums;
}

.stat-suffix {
  font-size: 0.5em;
  font-weight: var(--fw-semibold);
  color: var(--stat-accent, var(--brand-accent, #ea5501));
  margin-left: 0.06em;
  top: -0.45em;
  position: relative;
  vertical-align: baseline;
}

.stat-desc {
  font-size: var(--fs-body);
  font-weight: var(--fw-regular);
  line-height: 1.5;
  color: var(--stat-text, #6b7080);
}

@media (max-width: 639.98px) {
  .stat-cell {
    padding: 28px 20px 32px;
  }

  .stat-value {
    font-size: clamp(36px, 10vw, 48px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .stat-cell,
  .stat-cell::before {
    transition: none !important;
  }
}
</style>
