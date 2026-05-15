<template>
  <div class="chart-card">
    <div class="chart-header">
      <div>
        <div class="chart-title">Network Throughput — Real-Time</div>
        <div class="chart-sub">Inbound / Outbound (Mbps) · {{ store.timeRange }}</div>
      </div>
      <div style="display:flex;gap:6px">
        <button class="btn" :class="{ active: chartType === 'line' }" @click="setChartType('line')">Line</button>
        <button class="btn" :class="{ active: chartType === 'bar' }" @click="setChartType('bar')">Bar</button>
        <button class="btn" :class="{ active: chartType === 'area' }" @click="setChartType('area')">Area</button>
      </div>
    </div>
    <div class="chart-body">
      <canvas ref="canvasRef" height="200"></canvas>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useDashboardStore } from '../../stores/dashboard.store'

Chart.register(...registerables)

const store = useDashboardStore()
const chartType = ref<'line' | 'bar' | 'area'>('area')
const canvasRef = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

const CHART_DEFAULTS = {
  plugins: { legend: { labels: { color: '#94a3b8', font: { family: 'Syne', size: 11 }, boxWidth: 12 } } },
  scales: {
    x: { ticks: { color: '#475569', font: { family: 'Space Mono', size: 10 }, maxTicksLimit: 10 }, grid: { color: 'rgba(56,189,248,0.06)' }, border: { color: 'rgba(56,189,248,0.1)' } },
    y: { ticks: { color: '#475569', font: { family: 'Space Mono', size: 10 } }, grid: { color: 'rgba(56,189,248,0.06)' }, border: { color: 'rgba(56,189,248,0.1)' } },
  },
}

function buildChart() {
  if (!canvasRef.value) return
  const ctx = canvasRef.value.getContext('2d')
  if (!ctx) return
  
  if (chartInstance) {
    chartInstance.destroy()
  }

  const isArea = chartType.value === 'area'
  const isBar = chartType.value === 'bar'

  const labels = store.series.network.data.map(d => new Date(d.timestamp).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
  
  // Since we only track single "network" metric in store natively, we'll split it roughly for mock UI or just show network as total.
  // Wait, let's keep the split logic visually for inbound/outbound. We can use `requests` as inbound and `network` as outbound conceptually just for the mock, or split the network value.
  // Let's just split the network value in half randomly.
  const networkData = store.series.network.data.map(d => d.value)
  const inboundData = networkData.map(v => v * 0.6)
  const outboundData = networkData.map(v => v * 0.4)

  chartInstance = new Chart(ctx, {
    type: isBar ? 'bar' : 'line',
    data: {
      labels,
      datasets: [
        { label: 'Inbound', data: inboundData, borderColor: '#38bdf8', backgroundColor: isArea ? 'rgba(56,189,248,0.12)' : 'rgba(56,189,248,0.6)', fill: isArea, tension: 0.4, pointRadius: 0, borderWidth: 2 },
        { label: 'Outbound', data: outboundData, borderColor: '#818cf8', backgroundColor: isArea ? 'rgba(129,140,248,0.08)' : 'rgba(129,140,248,0.5)', fill: isArea, tension: 0.4, pointRadius: 0, borderWidth: 2 },
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 300 },
      interaction: { mode: 'index', intersect: false },
      plugins: { ...CHART_DEFAULTS.plugins, tooltip: { backgroundColor: '#0d1421', borderColor: 'rgba(56,189,248,0.2)', borderWidth: 1, titleColor: '#e2e8f0', bodyColor: '#94a3b8' } },
      scales: CHART_DEFAULTS.scales
    } as any
  })
}

function setChartType(type: 'line' | 'bar' | 'area') {
  chartType.value = type
  buildChart()
}

onMounted(() => {
  buildChart()
})

onUnmounted(() => {
  if (chartInstance) chartInstance.destroy()
})

watch(() => store.lastUpdated, () => {
  if (!chartInstance) return
  
  const networkData = store.series.network.data.map(d => d.value)
  const inboundData = networkData.map(v => v * 0.6)
  const outboundData = networkData.map(v => v * 0.4)
  const labels = store.series.network.data.map(d => new Date(d.timestamp).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))

  chartInstance.data.labels = labels
  if (chartInstance?.data?.datasets?.[0] && chartInstance?.data?.datasets?.[1]) {
    chartInstance.data.datasets[0].data = inboundData
    chartInstance.data.datasets[1].data = outboundData
  }
  chartInstance.update('none')
})
</script>
