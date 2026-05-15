<template>
  <div class="chart-wrapper">
    <div class="chart-header">
      <span class="chart-title">{{ title }}</span>
      <span class="chart-badge">LIVE</span>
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
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { useChartData } from '../../composables/useChartData'

use([LineChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer])

const props = defineProps<{ title: string }>()

const { timeLabels, multiSeriesData } = useChartData()

const updateOpts = { notMerge: false, replaceMerge: [], lazyUpdate: false }

const chartOption = computed(() => ({
  backgroundColor: 'transparent',
  animation: false,
  grid: { top: 20, right: 16, bottom: 40, left: 56, containLabel: false },
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(10,10,18,0.95)',
    borderColor: '#2a2a3e',
    borderWidth: 1,
    textStyle: { color: '#e0e0f0', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 },
    axisPointer: { type: 'line', lineStyle: { color: '#3a3a5c', width: 1 } },
  },
  legend: {
    show: false,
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
      interval: Math.floor(timeLabels.value.length / 6),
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
  series: multiSeriesData.value.map(s => ({
    name: s.name,
    type: 'line',
    data: s.data,
    smooth: true,
    symbol: 'none',
    lineStyle: { color: s.color, width: 1.5 },
    itemStyle: { color: s.color },
    emphasis: { disabled: true },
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

.chart-badge {
  font-size: 0.55rem;
  font-weight: 700;
  letter-spacing: 0.15em;
  color: #00f5d4;
  background: rgba(0, 245, 212, 0.1);
  border: 1px solid rgba(0, 245, 212, 0.3);
  padding: 2px 6px;
  border-radius: 4px;
  animation: pulse-badge 2s infinite;
}

@keyframes pulse-badge {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.chart { flex: 1; min-height: 0; }
</style>
