import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MetricSeries, MetricType, ActivityEvent, TimeRange, DataPoint, StreamPayload } from '../types/metrics'
import { filterDataByTimeRange, calcAverage, calcPeak } from '../utils/formatters'

const METRIC_META: Record<MetricType, { label: string; unit: string; color: string }> = {
  cpu:      { label: 'CPU Usage',      unit: '%',    color: '#00f5d4' },
  memory:   { label: 'Memory',         unit: '%',    color: '#f72585' },
  network:  { label: 'Network I/O',    unit: 'MB/s', color: '#7209b7' },
  requests: { label: 'Requests/sec',   unit: '/s',   color: '#3a86ff' },
  latency:  { label: 'Latency',        unit: 'ms',   color: '#fb8500' },
  errors:   { label: 'Error Rate',     unit: '%',    color: '#ef233c' },
}

const MAX_DATA_POINTS = 500
const MAX_FEED_ITEMS = 100

function makeSeries(id: MetricType): MetricSeries {
  const meta = METRIC_META[id]
  return {
    id,
    label: meta.label,
    unit: meta.unit,
    color: meta.color,
    data: [],
    current: 0,
    peak: 0,
    average: 0,
    trend: 'stable',
  }
}

export const useDashboardStore = defineStore('dashboard', () => {
  const isStreaming = ref(false)
  const isConnected = ref(false)
  const timeRange = ref<TimeRange>('5m')
  const searchQuery = ref('')
  const selectedMetrics = ref<MetricType[]>(['cpu', 'memory', 'network', 'requests', 'latency', 'errors'])
  const lastUpdated = ref<number | null>(null)
  const error = ref<string | null>(null)

  const series = ref<Record<MetricType, MetricSeries>>({
    cpu:      makeSeries('cpu'),
    memory:   makeSeries('memory'),
    network:  makeSeries('network'),
    requests: makeSeries('requests'),
    latency:  makeSeries('latency'),
    errors:   makeSeries('errors'),
  })

  const activityFeed = ref<ActivityEvent[]>([])

  // Derived
  const visibleSeries = computed(() =>
    selectedMetrics.value.map(id => series.value[id])
  )

  const filteredSeriesData = computed(() => {
    const result: Record<string, DataPoint[]> = {}
    for (const id of selectedMetrics.value) {
      result[id] = filterDataByTimeRange(series.value[id].data, timeRange.value)
    }
    return result
  })

  function ingestPayload(payload: StreamPayload) {
    const ts = payload.timestamp
    lastUpdated.value = ts

    for (const [key, value] of Object.entries(payload.metrics)) {
      const id = key as MetricType
      const s = series.value[id]
      if (!s) continue

      const prev = s.current
      const point: DataPoint = { timestamp: ts, value }

      // Trim to max points to prevent memory leaks
      if (s.data.length >= MAX_DATA_POINTS) {
        s.data.shift()
      }
      s.data.push(point)

      s.current = value
      s.peak = Math.max(s.peak, value)

      // Recalculate average on filtered window
      const windowed = filterDataByTimeRange(s.data, timeRange.value)
      s.average = calcAverage(windowed)
      s.peak = calcPeak(windowed)

      // Trend: compare last two values
      const diff = value - prev
      s.trend = Math.abs(diff) < 0.5 ? 'stable' : diff > 0 ? 'up' : 'down'
    }

    if (payload.event) {
      addEvent(payload.event)
    }
  }

  function addEvent(event: ActivityEvent) {
    activityFeed.value.unshift(event)
    if (activityFeed.value.length > MAX_FEED_ITEMS) {
      activityFeed.value.pop()
    }
  }

  function setTimeRange(range: TimeRange) {
    timeRange.value = range
  }

  function toggleMetric(id: MetricType) {
    const idx = selectedMetrics.value.indexOf(id)
    if (idx === -1) {
      selectedMetrics.value.push(id)
    } else if (selectedMetrics.value.length > 1) {
      selectedMetrics.value.splice(idx, 1)
    }
  }

  function setStreaming(val: boolean) {
    isStreaming.value = val
  }

  function setConnected(val: boolean) {
    isConnected.value = val
  }

  function setError(msg: string | null) {
    error.value = msg
  }

  function clearData() {
    for (const s of Object.values(series.value)) {
      s.data = []
      s.current = 0
      s.peak = 0
      s.average = 0
      s.trend = 'stable'
    }
    activityFeed.value = []
    lastUpdated.value = null
  }

  return {
    // state
    isStreaming,
    isConnected,
    timeRange,
    searchQuery,
    selectedMetrics,
    lastUpdated,
    error,
    series,
    activityFeed,
    // computed
    visibleSeries,
    filteredSeriesData,
    // actions
    ingestPayload,
    addEvent,
    setTimeRange,
    toggleMetric,
    setStreaming,
    setConnected,
    setError,
    clearData,
  }
})
