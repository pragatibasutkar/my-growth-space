import useLocalStorage from './useLocalStorage.js'
import { newId } from './useGoals.js'
import { sampleHabits } from '../data/sample.js'
import { dateKey, daysAgo } from '../utils/date.js'

// How many days in a row this habit was done, counting back from today.
// If today isn't ticked yet, the streak from yesterday still counts (you still have time today!).
export function habitStreak(habitId, doneByDay) {
  let streak = 0
  for (let i = 0; i < 366; i++) {
    const done = (doneByDay[dateKey(daysAgo(i))] ?? []).includes(habitId)
    if (done) streak++
    else if (i > 0) break
  }
  return streak
}

// Habits and their daily check-offs, saved in the browser.
// doneByDay looks like { "2026-12-09": ["water", "read"], ... }
export default function useHabits() {
  const [habits, setHabits] = useLocalStorage('mgs-habits', sampleHabits)
  const [doneByDay, setDoneByDay] = useLocalStorage('mgs-habits-done', {})

  const isDone = (habitId, key) => (doneByDay[key] ?? []).includes(habitId)

  const toggle = (habitId, key) =>
    setDoneByDay((prev) => {
      const list = prev[key] ?? []
      return { ...prev, [key]: list.includes(habitId) ? list.filter((x) => x !== habitId) : [...list, habitId] }
    })

  // Only count check-offs for habits that still exist.
  const doneCount = (key) => habits.filter((h) => isDone(h.id, key)).length

  return {
    habits,
    doneByDay,
    isDone,
    toggle,
    doneCount,
    addHabit: (fields) => setHabits((prev) => [...prev, { ...fields, id: newId() }]),
    saveHabit: (id, fields) => setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...fields } : h))),
    deleteHabit: (id) => setHabits((prev) => prev.filter((h) => h.id !== id)),
  }
}
