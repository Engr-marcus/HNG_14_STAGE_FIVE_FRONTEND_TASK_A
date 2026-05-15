<template>
  <div class="conn-overlay" v-if="connecting">
    <div class="conn-spinner"></div>
    <div style="font-family:var(--font-mono);font-size:0.8rem;color:var(--text2)">Initializing data streams…</div>
  </div>

  <div id="app">
    <DashboardHeader />

    <div class="error-bar" v-if="store.error">
      ⚠ {{ store.error }}
      <button class="btn danger" style="margin-left:auto" @click="store.setError(null)">Dismiss</button>
    </div>

    <div class="main">
      <div class="metric-row">
        <MetricCard v-for="metric in metricsToDisplay" :key="metric.id" :metric="metric"
          :isSelected="store.selectedMetrics.includes(metric.id)" @toggle="store.toggleMetric($event as any)" />
      </div>

      <div class="chart-grid">
        <LiveChart />
        <ProtocolBarChart />
      </div>

      <div class="bottom-row">
        <ActivityFeed />
        <TransactionTable />
        <HealthRadarChart />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import DashboardHeader from '../components/dashboard/Header.vue'
import MetricCard from '../components/charts/MetricCard.vue'
import LiveChart from '../components/charts/LiveChart.vue'
import ProtocolBarChart from '../components/charts/ProtocolBarChart.vue'
import HealthRadarChart from '../components/charts/HealthRadarChart.vue'
import ActivityFeed from '../components/feed/ActivityFeed.vue'
import TransactionTable from '../components/dashboard/TransactionTable.vue'
import { useDashboardStore } from '../stores/dashboard.store'
import { dataStream } from '../api/stream'

const store = useDashboardStore()
const connecting = ref(true)

// We want to display the 4 main metrics on top, like the original
const metricsToDisplay = computed(() => {
  return [
    store.series.network,
    store.series.latency,
    store.series.requests,
    store.series.errors
  ]
})

onMounted(() => {
  setTimeout(() => {
    connecting.value = false
    dataStream.connect({
      intervalMs: 1000,
      onData: (payload) => {
        store.ingestPayload(payload)
      }
    })
    store.setStreaming(true)
  }, 900)
})

onUnmounted(() => {
  dataStream.disconnect()
})
</script>
