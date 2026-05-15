<template>
  <header>
    <div class="logo">
      <div class="logo-pulse">
        <svg viewBox="0 0 24 24">
          <path d="M3 12h2l3-8 4 16 3-8h6" stroke="white" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
      NexusPulse
    </div>
    <div class="header-controls">
      <div class="search-wrap">
        <span class="search-icon">⌕</span>
        <input v-model="store.searchQuery" placeholder="Search events…" />
      </div>
      <div class="range-group">
        <button 
          v-for="r in ranges" 
          :key="r.value" 
          class="btn" 
          :class="{ active: store.timeRange === r.value }"
          @click="store.setTimeRange(r.value)"
        >
          {{ r.label }}
        </button>
      </div>
      <button class="btn" :class="{ active: !store.isStreaming }" @click="store.setStreaming(!store.isStreaming)">
        {{ store.isStreaming ? '⏸ Pause' : '▶ Resume' }}
      </button>
      <div class="toggle-theme" @click="toggleTheme">{{ darkMode ? '☀' : '🌙' }}</div>
      <div class="badge-live" :class="{ paused: !store.isStreaming }">
        <div class="dot" :class="{ paused: !store.isStreaming }"></div>
        {{ store.isStreaming ? 'LIVE' : 'PAUSED' }}
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useDashboardStore } from '../../stores/dashboard.store'
import type { TimeRange } from '../../types/metrics'

const store = useDashboardStore()
const darkMode = ref(true)

const ranges: { label: string; value: TimeRange }[] = [
  { label: '1 min', value: '1m' },
  { label: '5 min', value: '5m' },
  { label: '1 hr', value: '1h' }
]

function toggleTheme() {
  darkMode.value = !darkMode.value
  document.getElementById('app')?.classList.toggle('theme-light', !darkMode.value)
}

onMounted(() => {
  if (!darkMode.value) {
    document.getElementById('app')?.classList.add('theme-light')
  }
})
</script>
