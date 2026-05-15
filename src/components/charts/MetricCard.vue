<template>
  <div class="metric-card" :class="[`metric-card--${metric.id}`, { 'metric-card--selected': isSelected }]" @click="$emit('toggle', metric.id)">
    <div class="metric-card__header">
      <span class="metric-card__label">{{ metric.label }}</span>
      <span class="metric-card__trend" :class="`trend--${metric.trend}`">
        <span v-if="metric.trend === 'up'">↑</span>
        <span v-else-if="metric.trend === 'down'">↓</span>
        <span v-else>→</span>
      </span>
    </div>
    <div class="metric-card__value">
      <span class="metric-card__number" :style="{ color: metric.color }">{{ formattedValue }}</span>
    </div>
    <div class="metric-card__stats">
      <div class="metric-card__stat">
        <span class="stat-label">AVG</span>
        <span class="stat-value">{{ formattedAvg }}</span>
      </div>
      <div class="metric-card__stat">
        <span class="stat-label">PEAK</span>
        <span class="stat-value">{{ formattedPeak }}</span>
      </div>
    </div>
    <div class="metric-card__bar">
      <div
        class="metric-card__bar-fill"
        :style="{ width: `${barPercent}%`, background: metric.color }"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { MetricSeries } from '../../types/metrics'
import { formatValue } from '../../utils/formatters'

const props = defineProps<{
  metric: MetricSeries
  isSelected: boolean
}>()

defineEmits<{ (e: 'toggle', id: string): void }>()

const formattedValue = computed(() => formatValue(props.metric.current, props.metric.id))
const formattedAvg = computed(() => formatValue(props.metric.average, props.metric.id))
const formattedPeak = computed(() => formatValue(props.metric.peak, props.metric.id))

const barPercent = computed(() => {
  const maxes: Record<string, number> = {
    cpu: 100, memory: 100, errors: 15, latency: 800, network: 1200, requests: 8000,
  }
  const max = maxes[props.metric.id] ?? 100
  return Math.min((props.metric.current / max) * 100, 100)
})
</script>

<style scoped>
.metric-card {
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 1.25rem;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.metric-card::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: var(--accent);
  opacity: 0;
  transition: opacity 0.2s;
}

.metric-card--selected::before { opacity: 1; }
.metric-card:hover { border-color: var(--border-hover); transform: translateY(-1px); }
.metric-card--selected { border-color: var(--border-active); background: var(--card-bg-active); }

.metric-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.metric-card__label {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.metric-card__trend { font-size: 0.85rem; font-weight: 700; }
.trend--up { color: #ef233c; }
.trend--down { color: #00f5d4; }
.trend--stable { color: var(--text-muted); }

.metric-card__value { margin-bottom: 0.75rem; }

.metric-card__number {
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  font-size: 1.8rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
}

.metric-card__stats {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.metric-card__stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-label {
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--text-muted);
}

.stat-value {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.metric-card__bar {
  height: 3px;
  background: var(--border-color);
  border-radius: 2px;
  overflow: hidden;
}

.metric-card__bar-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}
</style>
