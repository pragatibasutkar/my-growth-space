import { useEffect, useState } from 'react'
import useLocalStorage from './useLocalStorage.js'
import { newId } from './useGoals.js'
import { sampleRoutine } from '../data/sample.js'

// "07:15" -> 435 (minutes after midnight)
export const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

// "07:15" -> "7:15 AM" (or "07:15" in 24-hour locales)
export const formatTime = (time) => {
  const d = new Date()
  const [h, m] = time.split(':').map(Number)
  d.setHours(h, m, 0, 0)
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export const formatDuration = (min) => {
  if (!min) return ''
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

export const periods = [
  { id: 'morning', label: 'Morning', emoji: '☀️', until: 12 * 60 },
  { id: 'afternoon', label: 'Afternoon', emoji: '🌤️', until: 17 * 60 },
  { id: 'evening', label: 'Evening', emoji: '🌙', until: 24 * 60 },
]

export const periodOf = (time) => periods.find((p) => toMinutes(time) < p.until).id

// Is this item planned for that date's weekday?
export const happensOn = (item, date) => !item.days.length || item.days.includes(date.getDay())

// The current time in minutes, refreshed every 30 seconds so "Now" and "Up next" stay correct.
export function useNowMinutes() {
  const read = () => {
    const d = new Date()
    return d.getHours() * 60 + d.getMinutes()
  }
  const [now, setNow] = useState(read)
  useEffect(() => {
    const id = setInterval(() => setNow(read()), 30000)
    return () => clearInterval(id)
  }, [])
  return now
}

// Routine items and their daily check-offs, saved in the browser.
// doneByDay looks like { "2026-12-09": ["r1", "r2"], ... }
export default function useRoutine() {
  const [items, setItems] = useLocalStorage('mgs-routine', sampleRoutine)
  const [doneByDay, setDoneByDay] = useLocalStorage('mgs-routine-done', {})

  const isDone = (id, key) => (doneByDay[key] ?? []).includes(id)

  return {
    items,
    isDone,
    // Items planned for a date, earliest first.
    itemsFor: (date) => items.filter((i) => happensOn(i, date)).sort((a, b) => toMinutes(a.time) - toMinutes(b.time)),
    toggle: (id, key) =>
      setDoneByDay((prev) => {
        const list = prev[key] ?? []
        return { ...prev, [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] }
      }),
    addItem: (fields) => setItems((prev) => [...prev, { ...fields, id: newId() }]),
    saveItem: (id, fields) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...fields } : i))),
    deleteItem: (id) => setItems((prev) => prev.filter((i) => i.id !== id)),
  }
}
