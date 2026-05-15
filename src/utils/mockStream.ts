import { useDashboardStore } from '../stores/dashboard.store'
import type { MetricType, ActivityEvent, StreamPayload } from '../types/metrics'

const SOURCES = ['API Gateway', 'Auth Service', 'CDN Edge', 'Database', 'Cache Layer', 'ML Engine', 'Queue Worker']
const MSGS_INFO = ['Request processed successfully', 'Cache hit rate above threshold', 'Replica sync complete', 'Health check passed']
const MSGS_WARN = ['High latency detected on replica', 'Memory usage approaching 80%', 'Queue depth increasing', 'Retry storm observed']
const MSGS_DANGER = ['Connection pool exhausted', 'Disk write failure on node-3', 'OOM kill on worker', 'Critical alert: timeout cascade']
const MSGS_OK = ['Auto-scaling triggered', 'Load balancer rebalanced', 'Backup completed', 'Alert resolved']

const randBetween = (min: number, max: number) => Math.random() * (max - min) + min
const randInt = (min: number, max: number) => Math.floor(randBetween(min, max + 1))

function randEvent(): ActivityEvent {
  const roll = Math.random()
  let type: ActivityEvent['type']
  let msgs: string[]

  if (roll < 0.50) { type = 'info'; msgs = MSGS_INFO }
  else if (roll < 0.75) { type = 'warning'; msgs = MSGS_WARN }
  else if (roll < 0.88) { type = 'error'; msgs = MSGS_DANGER }
  else { type = 'success'; msgs = MSGS_OK }

  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: Date.now(),
    type,
    source: SOURCES[randInt(0, SOURCES.length - 1)] ?? 'SYSTEM',
    message: msgs[randInt(0, msgs.length - 1)] ?? 'No activity'
  }
}

let streamTimer: ReturnType<typeof setInterval> | null = null

export function startMockStream() {
  const store = useDashboardStore()
  store.setStreaming(true)
  store.setConnected(true)

  if (streamTimer) clearInterval(streamTimer)

  // Seed initial data
  const now = Date.now()
  for (let i = 60; i >= 0; i--) {
    const ts = now - i * 1000
    store.ingestPayload({
      timestamp: ts,
      metrics: {
        cpu: randBetween(20, 80),
        memory: randBetween(40, 90),
        network: randBetween(10, 150),
        requests: randInt(2000, 12000),
        latency: randBetween(10, 80),
        errors: randBetween(0, 5)
      }
    })
  }

  // Generate 15 initial events
  for (let i = 0; i < 15; i++) {
    store.addEvent(randEvent())
  }

  streamTimer = setInterval(() => {
    if (!store.isStreaming) return

    const ts = Date.now()
    const payload: StreamPayload = {
      timestamp: ts,
      metrics: {
        cpu: randBetween(20, 90),
        memory: randBetween(40, 95),
        network: randBetween(10, 200),
        requests: randInt(2000, 15000),
        latency: randBetween(10, 100),
        errors: randBetween(0, 6)
      }
    }

    if (Math.random() < 0.35) {
      payload.event = randEvent()
    }

    store.ingestPayload(payload)
  }, 1000)
}

export function stopMockStream() {
  if (streamTimer) {
    clearInterval(streamTimer)
    streamTimer = null
  }
}
