<template>
  <div class="chart-card">
    <div class="chart-header">
      <div>
        <div class="chart-title">System Health</div>
        <div class="chart-sub">CPU · Mem · Disk · Net · DB</div>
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

const radarValues = ref<number[]>([75, 60, 85, 70, 90])

const CHART_DEFAULTS = {
  plugins: { legend: { labels: { color: '#94a3b8', font: { family: 'Syne', size: 11 }, boxWidth: 12 } } }
}

onMounted(() => {
  if (canvasRef.value) {
    const ctx = canvasRef.value.getContext('2d')
    if (ctx) {
      chartInstance = new Chart(ctx, {
        type: 'radar',
        data: {
          labels: ['CPU', 'Memory', 'Disk', 'Network', 'Database'],
          datasets: [{
            label: 'Health %',
            data: [...radarValues.value],
            backgroundColor: 'rgba(52,211,153,0.12)',
            borderColor: '#34d399',
            pointBackgroundColor: '#34d399',
            pointBorderColor: '#0d1421',
            pointRadius: 4,
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 400 },
          plugins: { ...CHART_DEFAULTS.plugins, legend: { display: false } },
          scales: {
            r: {
              min: 0,
              max: 100,
              ticks: { color: '#475569', font: { family: 'Space Mono', size: 9 }, stepSize: 25 },
              grid: { color: 'rgba(56,189,248,0.08)' },
              angleLines: { color: 'rgba(56,189,248,0.08)' },
              pointLabels: { color: '#94a3b8', font: { family: 'Syne', size: 10 } }
            }
          }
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
  
  const randBetween = (min: number, max: number) => Math.random() * (max - min) + min
  const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)
  
  if (radarValues.value) {
    radarValues.value[0] = clamp((radarValues.value[0] ?? 0) + randBetween(-5, 5), 20, 98)
    radarValues.value[1] = clamp((radarValues.value[1] ?? 0) + randBetween(-3, 3), 30, 95)
    radarValues.value[2] = clamp((radarValues.value[2] ?? 0) + randBetween(-1, 1), 50, 99)
    radarValues.value[3] = clamp((radarValues.value[3] ?? 0) + randBetween(-6, 6), 10, 98)
    radarValues.value[4] = clamp((radarValues.value[4] ?? 0) + randBetween(-2, 2), 60, 99)
  }
  
  if (chartInstance?.data?.datasets?.[0]) {
    chartInstance.data.datasets[0].data = [...radarValues.value]
    chartInstance.update()
  }
})
</script>
