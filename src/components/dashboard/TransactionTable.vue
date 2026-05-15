<template>
  <div class="chart-card">
    <div class="chart-header">
      <div>
        <div class="chart-title">Live Transactions</div>
        <div class="chart-sub">Last {{ transactions.length }} trades</div>
      </div>
    </div>
    <div style="overflow-x:auto">
      <table>
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Price</th>
            <th>Δ</th>
            <th>Vol</th>
            <th>Side</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in transactions" :key="t.id">
            <td>{{ t.symbol }}</td>
            <td style="font-family:var(--font-mono)">{{ t.price }}</td>
            <td :class="t.change >= 0 ? 'td-pos' : 'td-neg'">{{ t.change >= 0 ? '+' : '' }}{{ t.change.toFixed(2) }}%</td>
            <td style="color:var(--text3);font-family:var(--font-mono);font-size:0.72rem">{{ t.volume }}</td>
            <td><span class="td-badge" :class="t.side === 'BUY' ? 'badge-buy' : 'badge-sell'">{{ t.side }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useDashboardStore } from '../../stores/dashboard.store'

interface Transaction { id: number; symbol: string; price: string; change: number; volume: string; side: 'BUY' | 'SELL' }

const store = useDashboardStore()
const transactions = ref<Transaction[]>([])
const SYMBOLS = ['BTC/USD', 'ETH/USD', 'SOL/USD', 'MATIC', 'AVAX', 'LINK', 'DOT', 'ADA']

const randBetween = (min: number, max: number) => Math.random() * (max - min) + min
const randInt = (min: number, max: number) => Math.floor(randBetween(min, max + 1))
const fmt = (n: number) => n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : n.toFixed(2)

let timer: ReturnType<typeof setInterval> | null = null

function addTransaction() {
  const sym = SYMBOLS[randInt(0, SYMBOLS.length - 1)] ?? 'BTC'
  const symbolKey = sym.split('/')[0] ?? 'BTC'
  const base: Record<string, number> = { BTC: 62000, ETH: 3200, SOL: 145, MATIC: 0.9, AVAX: 38, LINK: 16, DOT: 9, ADA: 0.5 }
  const b = base[symbolKey] ?? 100
  
  transactions.value.unshift({ 
    id: Date.now() + Math.random(), 
    symbol: sym, 
    price: (b * (1 + randBetween(-0.01, 0.01))).toFixed(sym.includes('MATIC') || sym.includes('ADA') ? 4 : 2), 
    change: randBetween(-2, 2), 
    volume: fmt(randInt(500, 500000)), 
    side: Math.random() > 0.5 ? 'BUY' : 'SELL' 
  })
  
  if (transactions.value.length > 12) {
    transactions.value.pop()
  }
}

onMounted(() => {
  for(let i=0; i<12; i++) addTransaction()
  timer = setInterval(() => {
    if (store.isStreaming && Math.random() < 0.6) {
      addTransaction()
    }
  }, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>
