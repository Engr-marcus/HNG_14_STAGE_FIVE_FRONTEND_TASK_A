<template>
  <div class="feed-wrapper">
    <div class="feed-header">
      <span class="feed-title">Activity Feed</span>
      <div class="feed-controls">
        <input
          v-model="searchQuery"
          class="feed-search"
          placeholder="Filter events..."
          type="text"
        />
        <select v-model="filterType" class="feed-filter">
          <option value="">All</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="error">Error</option>
          <option value="success">Success</option>
        </select>
      </div>
    </div>
    <div class="feed-list" ref="listRef">
      <transition-group name="feed-item" tag="div">
        <div
          v-for="event in filteredEvents"
          :key="event.id"
          class="feed-item"
          :class="`feed-item--${event.type}`"
        >
          <div class="feed-item__indicator" />
          <div class="feed-item__content">
            <div class="feed-item__top">
              <span class="feed-item__source">{{ event.source }}</span>
              <span class="feed-item__time">{{ formatTimestamp(event.timestamp) }}</span>
            </div>
            <span class="feed-item__message">{{ event.message }}</span>
          </div>
          <span class="feed-item__badge" :class="`badge--${event.type}`">{{ event.type }}</span>
        </div>
      </transition-group>
      <div v-if="!filteredEvents.length" class="feed-empty">
        <span>No events match your filter</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDashboardStore } from '../../stores/dashboard.store'
import { formatTimestamp } from '../../utils/formatters'
import type { ActivityEvent } from '../../types/metrics'

const store = useDashboardStore()
const searchQuery = ref('')
const filterType = ref<'' | ActivityEvent['type']>('')

const filteredEvents = computed(() => {
  let items = store.activityFeed
  if (filterType.value) items = items.filter(e => e.type === filterType.value)
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    items = items.filter(e =>
      e.message.toLowerCase().includes(q) || e.source.toLowerCase().includes(q)
    )
  }
  return items.slice(0, 60)
})
</script>

<style scoped>
.feed-wrapper {
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.feed-header {
  padding: 1.25rem 1.25rem 0.75rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--border-color);
  flex-wrap: wrap;
  gap: 0.5rem;
}

.feed-title {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.feed-controls {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.feed-search,
.feed-filter {
  background: var(--input-bg);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  color: var(--text-primary);
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.7rem;
  padding: 4px 8px;
  outline: none;
  transition: border-color 0.2s;
}

.feed-search { width: 140px; }
.feed-search:focus,
.feed-filter:focus { border-color: #00f5d4; }

.feed-list {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
  scrollbar-width: thin;
  scrollbar-color: var(--border-color) transparent;
}

.feed-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.6rem 0.75rem;
  border-radius: 8px;
  margin-bottom: 4px;
  transition: background 0.15s;
  border: 1px solid transparent;
}

.feed-item:hover { background: var(--card-bg-active); }
.feed-item--error { border-color: rgba(239,35,60,0.15); }
.feed-item--warning { border-color: rgba(251,133,0,0.15); }

.feed-item__indicator {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-top: 5px;
  flex-shrink: 0;
}

.feed-item--info .feed-item__indicator { background: #3a86ff; }
.feed-item--warning .feed-item__indicator { background: #fb8500; }
.feed-item--error .feed-item__indicator { background: #ef233c; }
.feed-item--success .feed-item__indicator { background: #00f5d4; }

.feed-item__content { flex: 1; min-width: 0; }

.feed-item__top {
  display: flex;
  justify-content: space-between;
  margin-bottom: 2px;
}

.feed-item__source {
  font-size: 0.65rem;
  font-weight: 700;
  font-family: 'JetBrains Mono', monospace;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.feed-item__time {
  font-size: 0.6rem;
  font-family: 'JetBrains Mono', monospace;
  color: var(--text-muted);
}

.feed-item__message {
  font-size: 0.72rem;
  color: var(--text-primary);
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}

.feed-item__badge {
  font-size: 0.55rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 2px 6px;
  border-radius: 4px;
  flex-shrink: 0;
  margin-top: 2px;
}

.badge--info { background: rgba(58,134,255,0.15); color: #3a86ff; }
.badge--warning { background: rgba(251,133,0,0.15); color: #fb8500; }
.badge--error { background: rgba(239,35,60,0.15); color: #ef233c; }
.badge--success { background: rgba(0,245,212,0.15); color: #00f5d4; }

.feed-empty {
  text-align: center;
  padding: 2rem;
  color: var(--text-muted);
  font-size: 0.75rem;
}

/* Transition */
.feed-item-enter-active { transition: all 0.3s ease; }
.feed-item-enter-from { opacity: 0; transform: translateX(-12px); }
</style>
