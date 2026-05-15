<template>
  <div class="chart-wrapper">
    <div class="chart-header">
      <span class="chart-title">{{ title }}</span>
      <div class="chart-legend">
        <div
          v-for="s in multiSeriesData"
          :key="s.id"
          class="legend-item"
        >
          <span class="legend-dot" :style="{ background: s.color }" />
          <span class="legend-label">{{ s.name }}</span>
        </div>
      </div>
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
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { useChartData } from '../../composables/useChartData'

use([LineChart, GridComponent, TooltipComponent, CanvasRenderer])

defineProps<{ title: string }>()

const { timeLabels, multiSeriesData } = useChartData()
const updateOpts = { notMerge: false, replaceMerge: [], lazyUpdate: false }

const chartOption = computed(() => ({
  backgroundColor: 'transparent',
  animation: false,
  grid: { top: 10, right: 16, bottom: 36, left: 56, containLabel: false },
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(10,10,18,0.95)',
    borderColor: '#2a2a3e',
    borderWidth: 1,
    textStyle: { color: '#e0e0f0', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 },
  },
  xAxis: {
    type: 'category',
    data: timeLabels.value,
    axisLine: { lineStyle: { color: '#2a2a3e' } },
    axisTick: { show: false },
    axisLabel: {
      color: '#5a5a7a',
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: 10,
      interval: Math.floor(timeLabels.value.length / 5),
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
  series: multiSeriesData.value.map((s) => ({
    name: s.name,
    type: 'line',
    data: s.data,
    smooth: true,
    symbol: 'none',
    lineStyle: { color: s.color, width: 1.5 },
    areaStyle: {
      color: {
        type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [
          { offset: 0, color: s.color + '33' },
          { offset: 1, color: s.color + '00' },
        ],
      },
    },
    itemStyle: { color: s.color },
    stack: undefined,
  })),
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
  align-items: flex-start;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.chart-title {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.legend-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-label {
  font-size: 0.65rem;
  color: var(--text-muted);
  font-family: 'JetBrains Mono', monospace;
}

.chart { flex: 1; min-height: 0; }
</style>
