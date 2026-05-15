import type { StreamPayload, MetricType, ActivityEvent } from '../types/metrics'
import { sanitizeNumeric, clamp, generateId } from '../utils/formatters'

type StreamCallback = (payload: StreamPayload) => void
type ErrorCallback = (err: Error) => void

interface StreamConfig {
  intervalMs: number
  onData: StreamCallback
  onError?: ErrorCallback
}

const EVENT_SOURCES: Array<{ source: string; messages: string[]; type: ActivityEvent['type'] }> = [
  {
    source: 'nginx',
    type: 'info',
    messages: ['GET /api/v1/metrics 200 12ms', 'POST /api/v1/events 201 8ms', 'GET /health 200 2ms'],
  },
  {
    source: 'postgres',
    type: 'warning',
    messages: ['Slow query detected: 1.2s', 'Connection pool at 80%', 'Index scan on metrics_table'],
  },
  {
    source: 'redis',
    type: 'success',
    messages: ['Cache hit ratio: 94.2%', 'Evicted 128 keys', 'Replica sync complete'],
  },
  {
    source: 'auth-service',
    type: 'error',
    messages: ['Failed login attempt from 192.168.1.45', 'JWT expired for user#4821', 'Rate limit exceeded'],
  },
  {
    source: 'k8s',
    type: 'info',
    messages: ['Pod realtime-worker-3 restarted', 'Scaling deployment to 4 replicas', 'Health check passed'],
  },
]

// Smooth random walk per metric
const walkers: Record<MetricType, number> = {
  cpu: 45,
  memory: 62,
  network: 340,
  requests: 1200,
  latency: 85,
  errors: 2.1,
}

const bounds: Record<MetricType, [number, number]> = {
  cpu: [5, 98],
  memory: [30, 95],
  network: [50, 1200],
  requests: [100, 8000],
  latency: [10, 800],
  errors: [0, 15],
}

function walk(metric: MetricType, volatility = 0.08): number {
  const [min, max] = bounds[metric]
  const range = max - min
  const delta = (Math.random() - 0.5) * 2 * volatility * range
  walkers[metric] = clamp(walkers[metric] + delta, min, max)
  return walkers[metric]
}

function maybeGenerateEvent(): ActivityEvent | undefined {
  if (Math.random() > 0.25) return undefined

  if (EVENT_SOURCES.length === 0) return undefined

  const src =
    EVENT_SOURCES[Math.floor(Math.random() * EVENT_SOURCES.length)]

  if (!src) return undefined

  const msg =
    src.messages[Math.floor(Math.random() * src.messages.length)] ?? 'Event occurred'

  return {
    id: generateId(),
    timestamp: Date.now(),
    type: src.type,
    source: src.source,
    message: msg,
  }
}

export function validatePayload(payload: unknown): payload is StreamPayload {
  if (!payload || typeof payload !== 'object') return false
  const p = payload as Record<string, unknown>
  return typeof p.timestamp === 'number' && typeof p.metrics === 'object'
}

export class DataStream {
  private intervalId: ReturnType<typeof setInterval> | null = null
  private config: StreamConfig | null = null
  private active = false

  connect(config: StreamConfig): void {
    this.config = config
    this.active = true
    this._tick()
    this.intervalId = setInterval(() => {
      if (this.active) this._tick()
    }, config.intervalMs)
  }

  private _tick(): void {
    if (!this.config) return
    try {
      const payload: StreamPayload = {
        timestamp: Date.now(),
        metrics: {
          cpu: sanitizeNumeric(walk('cpu')),
          memory: sanitizeNumeric(walk('memory')),
          network: sanitizeNumeric(walk('network', 0.12)),
          requests: sanitizeNumeric(walk('requests', 0.15)),
          latency: sanitizeNumeric(walk('latency', 0.1)),
          errors: sanitizeNumeric(walk('errors', 0.06)),
        },
        event: maybeGenerateEvent(),
      }
      if (validatePayload(payload)) {
        this.config.onData(payload)
      }
    } catch (err) {
      this.config.onError?.(err instanceof Error ? err : new Error(String(err)))
    }
  }

  pause(): void {
    this.active = false
  }

  resume(): void {
    this.active = true
  }

  disconnect(): void {
    this.active = false
    if (this.intervalId !== null) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.config = null
  }

  get isActive(): boolean {
    return this.active
  }
}

export const dataStream = new DataStream()
