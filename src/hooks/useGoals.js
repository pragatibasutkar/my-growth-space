import useLocalStorage from './useLocalStorage.js'
import { sampleGoals } from '../data/sample.js'

export const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`

// A goal's progress comes from its steps. A goal marked complete is always 100%.
export function goalProgress(goal) {
  if (goal.completed) return 100
  if (!goal.steps.length) return 0
  return Math.round((goal.steps.filter((s) => s.done).length / goal.steps.length) * 100)
}

// Whole days from today until the target date (negative = overdue). null if there's no date.
export function daysLeft(targetDate) {
  if (!targetDate) return null
  const [y, m, d] = targetDate.split('-').map(Number)
  const target = new Date(y, m - 1, d)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((target - today) / 86400000)
}

// All goal data and actions in one place, saved in the browser.
export default function useGoals() {
  const [goals, setGoals] = useLocalStorage('mgs-goals', sampleGoals)

  const update = (id, change) => setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...change(g) } : g)))

  return {
    goals,
    addGoal: (goal) => setGoals((prev) => [{ ...goal, id: newId(), completed: false }, ...prev]),
    saveGoal: (id, fields) => update(id, () => fields),
    deleteGoal: (id) => setGoals((prev) => prev.filter((g) => g.id !== id)),
    toggleComplete: (id) => update(id, (g) => ({ completed: !g.completed })),
    toggleStep: (id, stepId) =>
      update(id, (g) => ({ steps: g.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)) })),
    addStep: (id, text) => update(id, (g) => ({ steps: [...g.steps, { id: newId(), text, done: false }] })),
    deleteStep: (id, stepId) => update(id, (g) => ({ steps: g.steps.filter((s) => s.id !== stepId) })),
  }
}
