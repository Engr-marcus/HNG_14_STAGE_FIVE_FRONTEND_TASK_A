import { ref, onUnmounted } from 'vue'
import { dataStream } from '../api/stream'
import { useDashboardStore } from '../stores/dashboard.store'

const STREAM_INTERVAL_MS = 800

export function useRealtimeStream() {
  const store = useDashboardStore()
  const reconnectAttempts = ref(0)
  const maxReconnectAttempts = 5
  let reconnectTimeout: ReturnType<typeof setTimeout> | null = null

  function connect() {
    try {
      dataStream.connect({
        intervalMs: STREAM_INTERVAL_MS,
        onData: (payload) => {
          store.ingestPayload(payload)
          store.setConnected(true)
          store.setError(null)
          reconnectAttempts.value = 0
        },
        onError: (err) => {
          store.setError(`Stream error: ${err.message}`)
          scheduleReconnect()
        },
      })
      store.setStreaming(true)
      store.setConnected(true)
    } catch (err) {
      store.setError('Failed to connect to stream')
      scheduleReconnect()
    }
  }

  function disconnect() {
    dataStream.disconnect()
    store.setStreaming(false)
    store.setConnected(false)
    if (reconnectTimeout) {
      clearTimeout(reconnectTimeout)
      reconnectTimeout = null
    }
  }

  function pause() {
    dataStream.pause()
    store.setStreaming(false)
  }

  function resume() {
    dataStream.resume()
    store.setStreaming(true)
  }

  function toggleStream() {
    if (store.isStreaming) {
      pause()
    } else {
      resume()
    }
  }

  function scheduleReconnect() {
    if (reconnectAttempts.value >= maxReconnectAttempts) {
      store.setError('Max reconnect attempts reached. Please refresh.')
      return
    }
    // Exponential backoff
    const delay = Math.min(1000 * 2 ** reconnectAttempts.value, 30_000)
    reconnectAttempts.value++
    reconnectTimeout = setTimeout(() => {
      connect()
    }, delay)
  }

  onUnmounted(() => {
    disconnect()
  })

  return {
    connect,
    disconnect,
    pause,
    resume,
    toggleStream,
    reconnectAttempts,
  }
}
