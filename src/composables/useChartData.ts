import { computed } from 'vue'
import { useDashboardStore } from '../stores/dashboard.store'
import { formatTimestamp } from '../utils/formatters'
import type { MetricType } from '../types/metrics'

export function useChartData(metricId?: MetricType) {
  const store = useDashboardStore()

  // Time axis labels (shared across all charts)
  const timeLabels = computed(() => {
    const baseId = metricId ?? store.selectedMetrics[0]
    if (!baseId) return []
    const data = store.filteredSeriesData[baseId] ?? []
    return data.map(d => formatTimestamp(d.timestamp))
  })

  // Single metric series data for line/area/bar charts
  const seriesValues = computed(() => {
    if (!metricId) return []
    return (store.filteredSeriesData[metricId] ?? []).map(d => parseFloat(d.value.toFixed(2)))
  })

  // All selected metrics for multi-series charts
  const multiSeriesData = computed(() =>
    store.visibleSeries.map(s => ({
      id: s.id,
      name: s.label,
      color: s.color,
      data: (store.filteredSeriesData[s.id] ?? []).map(d => parseFloat(d.value.toFixed(2))),
    }))
  )

  // Bar chart: latest values for all metrics
  const barData = computed(() =>
    store.visibleSeries.map(s => ({
      name: s.label,
      value: parseFloat(s.current.toFixed(2)),
      color: s.color,
    }))
  )

  return {
    timeLabels,
    seriesValues,
    multiSeriesData,
    barData,
  }
}
