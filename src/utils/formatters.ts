import { format, formatDistanceToNow } from 'date-fns'
import type { MetricType, DataPoint, TimeRange } from '../types/metrics'

export function formatValue(value: number, metricType: MetricType): string {
  switch (metricType) {
    case 'cpu':
    case 'memory':
    case 'errors':
      return `${value.toFixed(1)}%`
    case 'network':
      return value >= 1000 ? `${(value / 1000).toFixed(2)} GB/s` : `${value.toFixed(1)} MB/s`
    case 'requests':
      return value >= 1000 ? `${(value / 1000).toFixed(1)}k/s` : `${Math.round(value)}/s`
    case 'latency':
      return `${value.toFixed(0)}ms`
    default:
      return value.toFixed(2)
  }
}

export function formatTimestamp(ts: number): string {
  return format(new Date(ts), 'HH:mm:ss')
}

export function formatRelativeTime(ts: number): string {
  return formatDistanceToNow(new Date(ts), { addSuffix: true })
}

export function formatFullDate(ts: number): string {
  return format(new Date(ts), 'MMM dd, HH:mm:ss')
}

export function getTimeRangeMs(range: TimeRange): number {
  const map: Record<TimeRange, number> = {
    '1m': 60_000,
    '5m': 300_000,
    '15m': 900_000,
    '1h': 3_600_000,
  }
  return map[range]
}

export function filterDataByTimeRange(data: DataPoint[], range: TimeRange): DataPoint[] {
  const cutoff = Date.now() - getTimeRangeMs(range)
  return data.filter(d => d.timestamp >= cutoff)
}

export function calcAverage(data: DataPoint[]): number {
  if (!data.length) return 0
  return data.reduce((sum, d) => sum + d.value, 0) / data.length
}

export function calcPeak(data: DataPoint[]): number {
  if (!data.length) return 0
  return Math.max(...data.map(d => d.value))
}

export function sanitizeNumeric(val: unknown): number {
  const n = Number(val)
  return isFinite(n) && !isNaN(n) ? n : 0
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
