export type MetricType = 'cpu' | 'memory' | 'network' | 'requests' | 'latency' | 'errors'

export interface DataPoint {
  timestamp: number
  value: number
}

export interface MetricSeries {
  id: MetricType
  label: string
  unit: string
  color: string
  data: DataPoint[]
  current: number
  peak: number
  average: number
  trend: 'up' | 'down' | 'stable'
}

export interface ActivityEvent {
  id: string
  timestamp: number
  type: 'info' | 'warning' | 'error' | 'success'
  source: string
  message: string
  value?: number
}

export interface StreamPayload {
  timestamp: number
  metrics: Record<MetricType, number>
  event?: ActivityEvent
}

export interface DashboardState {
  isStreaming: boolean
  isConnected: boolean
  timeRange: TimeRange
  selectedMetrics: MetricType[]
  series: Record<MetricType, MetricSeries>
  activityFeed: ActivityEvent[]
  lastUpdated: number | null
  error: string | null
}

export type TimeRange = '1m' | '5m' | '15m' | '1h'

export interface ChartOptions {
  showGrid: boolean
  showLegend: boolean
  smooth: boolean
  filled: boolean
}
