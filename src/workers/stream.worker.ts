// stream.worker.ts — offloads data aggregation off the main thread
import type { DataPoint, TimeRange } from '../types/metrics'

interface WorkerMessage {
  type: 'AGGREGATE'
  data: DataPoint[]
  range: TimeRange
}

interface WorkerResult {
  type: 'RESULT'
  average: number
  peak: number
  count: number
}

const RANGE_MS: Record<TimeRange, number> = {
  '1m':  60_000,
  '5m':  300_000,
  '15m': 900_000,
  '1h':  3_600_000,
}

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
  const { type, data, range } = e.data
  if (type !== 'AGGREGATE') return

  const cutoff = Date.now() - RANGE_MS[range]
  const filtered = data.filter(d => d.timestamp >= cutoff)

  let sum = 0
  let peak = 0
  for (const pt of filtered) {
    sum += pt.value
    if (pt.value > peak) peak = pt.value
  }

  const result: WorkerResult = {
    type: 'RESULT',
    average: filtered.length ? sum / filtered.length : 0,
    peak,
    count: filtered.length,
  }

  self.postMessage(result)
}
