<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

type Day = { date: string; count: number; level: number }
const year = 2026
const viewport = ref<HTMLElement | null>(null)
const days = ref<Day[]>([])
const state = ref<'loading' | 'ready' | 'unavailable'>('loading')
const active = ref('')
const hovered = ref('')
const today = new Date().toISOString().slice(0, 10)
const monthFormat = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' })
const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' })
const msPerDay = 86_400_000
const at = (date: string) => new Date(date + 'T00:00:00Z')
const first = Date.UTC(year, 0, 1)
const weekday = new Date(first).getUTCDay()
const totalDays = (Date.UTC(year + 1, 0, 1) - first) / msPerDay
const slots = Array.from({ length: totalDays }, (_, index) => {
  const date = new Date(first + index * msPerDay)
  return {
    date: date.toISOString().slice(0, 10),
    x: 27 + Math.floor((index + weekday) / 7) * 12,
    y: 20 + date.getUTCDay() * 12,
    month: date.getUTCDate() === 1 ? monthFormat.format(date) : '',
  }
})
const months = slots.filter(slot => slot.month)
const cells = computed(() => {
  const byDate = new Map(days.value.map(day => [day.date, day]))
  return slots.map(slot => ({ ...slot, data: byDate.get(slot.date) }))
})
const selected = computed(() => days.value.find(day => day.date === (hovered.value || active.value)))
const describe = (day: Day) => day.count + (day.count === 1 ? ' contribution' : ' contributions') + ' on ' + dateFormat.format(at(day.date))
const width = Math.max(663, (slots.at(-1)?.x ?? 0) + 12)
const levels = ['#eee', '#bcbcbc', '#909090', '#616161', '#333']
const controller = new AbortController()

function navigate(event: KeyboardEvent, date: string) {
  const offsets: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }
  const offset = offsets[event.key]
  if (offset === undefined && !['Home', 'End', 'Enter', ' '].includes(event.key)) return
  event.preventDefault()
  if (event.key === 'Enter' || event.key === ' ') { active.value = date; return }
  const index = days.value.findIndex(day => day.date === date)
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? days.value.length - 1 : Math.max(0, Math.min(days.value.length - 1, index + (offset ?? 0)))
  const nextDate = days.value[next]?.date
  if (!nextDate) return
  active.value = nextDate
  viewport.value?.querySelector<SVGElement>('[data-day="' + nextDate + '"]')?.focus()
}

onMounted(async () => {
  try {
    const result = await $fetch<{ days: Day[] }>('/api/contributions', { signal: controller.signal, retry: 0 })
    if (!Array.isArray(result?.days)) throw new Error('Calendar unavailable')
    days.value = result.days.filter(day => day.date.startsWith(year + '-') && day.date <= today)
    if (!days.value.length) throw new Error('Calendar unavailable')
    active.value = days.value.at(-1)?.date ?? ''
    state.value = 'ready'
  } catch {
    if (!controller.signal.aborted) state.value = 'unavailable'
  }
})

onBeforeUnmount(() => controller.abort())
</script>

<template>
  <div ref="viewport" class="github-chart-wrap" role="region" :aria-label="year + ' GitHub contributions, scroll horizontally for later months'">
    <svg class="github-chart github-chart-interactive" :viewBox="'0 0 ' + width + ' 104'" :width="width" height="104" role="group" :aria-label="'Daily GitHub contribution counts for ' + year">
      <g font-family="Arial, sans-serif" font-size="10" fill="#676767" aria-hidden="true">
        <text x="0" y="40">Mon</text><text x="0" y="64">Wed</text><text x="0" y="88">Fri</text>
        <text v-for="month in months" :key="month.month" :x="month.x" y="11">{{ month.month }}</text>
      </g>
      <rect v-for="offset in weekday" :key="'leading-' + offset" data-calendar-padding aria-hidden="true"
        x="27" :y="20 + (offset - 1) * 12" width="10" height="10" rx="1.5" fill="#eee" opacity=".35" />
      <template v-for="cell in cells" :key="cell.date">
        <rect v-if="cell.data" :data-day="cell.date" :x="cell.x" :y="cell.y" width="10" height="10" rx="1.5"
          :fill="levels[cell.data.level]" :class="{ 'is-selected': active === cell.date }" :tabindex="active === cell.date ? 0 : -1"
          role="button" :aria-pressed="active === cell.date" :aria-current="cell.date === today ? 'date' : undefined" :aria-label="describe(cell.data)"
          @pointerenter="hovered = cell.date" @pointerleave="hovered = ''" @focus="active = cell.date"
          @click="active = cell.date" @keydown="navigate($event, cell.date)" />
        <rect v-else aria-hidden="true" :x="cell.x" :y="cell.y" width="10" height="10" rx="1.5" fill="#eee" opacity=".35" />
      </template>
    </svg>
  </div>
  <p id="contribution-day-detail" class="contribution-day-detail mono muted" aria-live="polite">
    {{ selected ? describe(selected) : state === 'loading' ? 'Loading contribution counts…' : 'Contribution counts are currently unavailable.' }}
  </p>
</template>
