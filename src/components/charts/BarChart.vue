<template>
  <div class="chart-wrapper">
    <div class="chart-header">
      <span class="chart-title">{{ title }}</span>
      <span class="chart-sub">Current values snapshot</span>
    </div>
    <v-chart
      class="chart"
      :option="chartOption"
      :update-options="updateOpts"
      autoresize
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { useChartData } from '../../composables/useChartData'

use([BarChart, GridComponent, TooltipComponent, CanvasRenderer])

defineProps<{ title: string }>()

const { barData } = useChartData()
const updateOpts = { notMerge: false, replaceMerge: [], lazyUpdate: false }

const chartOption = computed(() => ({
  backgroundColor: 'transparent',
  animation: false,
  grid: { top: 10, right: 16, bottom: 60, left: 56, containLabel: false },
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(10,10,18,0.95)',
    borderColor: '#2a2a3e',
    borderWidth: 1,
    textStyle: { color: '#e0e0f0', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 },
    axisPointer: { type: 'shadow' },
  },
  xAxis: {
    type: 'category',
    data: barData.value.map(d => d.name),
    axisLine: { lineStyle: { color: '#2a2a3e' } },
    axisTick: { show: false },
    axisLabel: {
      color: '#5a5a7a',
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: 9,
      rotate: 30,
    },
    splitLine: { show: false },
  },
  yAxis: {
    type: 'value',
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: '#5a5a7a', fontFamily: 'JetBrains Mono, monospace', fontSize: 10 },
    splitLine: { lineStyle: { color: '#1a1a2e', type: 'dashed' } },
  },
  series: [
    {
      type: 'bar',
      data: barData.value.map(d => ({
        value: d.value,
        itemStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: d.color },
              { offset: 1, color: d.color + '44' },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
      })),
      barWidth: '55%',
      emphasis: {
        itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.3)' },
      },
    },
  ],
}))
</script>

<style scoped>
.chart-wrapper {
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 1.25rem;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.chart-title {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.chart-sub {
  font-size: 0.65rem;
  color: var(--text-muted);
  font-style: italic;
}

.chart { flex: 1; min-height: 0; }
</style>
