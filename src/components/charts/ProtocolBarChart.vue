<template>
  <div class="chart-card">
    <div class="chart-header">
      <div>
        <div class="chart-title">Traffic Distribution</div>
        <div class="chart-sub">By protocol · Live</div>
      </div>
    </div>
    <div class="chart-body">
      <canvas ref="canvasRef" height="200"></canvas>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useDashboardStore } from '../../stores/dashboard.store'

Chart.register(...registerables)

const store = useDashboardStore()
const canvasRef = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

const protocolData = ref<Record<string, number>>({ HTTP: 0, HTTPS: 0, WS: 0, gRPC: 0, TCP: 0 })

const CHART_DEFAULTS = {
  plugins: { legend: { labels: { color: '#94a3b8', font: { family: 'Syne', size: 11 }, boxWidth: 12 } } },
  scales: {
    x: { ticks: { color: '#475569', font: { family: 'Space Mono', size: 10 } }, grid: { color: 'rgba(56,189,248,0.06)' }, border: { color: 'rgba(56,189,248,0.1)' } },
    y: { ticks: { color: '#475569', font: { family: 'Space Mono', size: 10 } }, grid: { color: 'rgba(56,189,248,0.06)' }, border: { color: 'rgba(56,189,248,0.1)' } },
  },
}

onMounted(() => {
  if (canvasRef.value) {
    const ctx = canvasRef.value.getContext('2d')
    if (ctx) {
      chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: Object.keys(protocolData.value),
          datasets: [{
            label: 'Requests',
            data: Object.values(protocolData.value),
            backgroundColor: ['#38bdf8', '#818cf8', '#34d399', '#fb923c', '#f87171'].map(c => c + 'cc'),
            borderColor: ['#38bdf8', '#818cf8', '#34d399', '#fb923c', '#f87171'],
            borderWidth: 1,
            borderRadius: 5
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 250 },
          plugins: { ...CHART_DEFAULTS.plugins, legend: { display: false } },
          scales: CHART_DEFAULTS.scales
        } as any
      })
    }
  }
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
})

// Update data periodically when streaming
watch(() => store.lastUpdated, () => {
  if (!store.isStreaming) return
  
  const randBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1) + min)
  protocolData.value = {
    HTTP: randBetween(20, 300),
    HTTPS: randBetween(20, 300),
    WS: randBetween(20, 300),
    gRPC: randBetween(20, 300),
    TCP: randBetween(20, 300)
  }
  
  if (chartInstance?.data?.datasets?.[0]) {
    chartInstance.data.datasets[0].data = Object.values(protocolData.value)
    chartInstance.update('none')
  }
})
</script>
