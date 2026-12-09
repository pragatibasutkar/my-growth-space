import { useState } from 'react'
import { Plus, Check, Flame, Pencil, Trash2, CalendarCheck, Percent } from 'lucide-react'
import Card from '../components/Card.jsx'
import HabitForm from '../components/HabitForm.jsx'
import useHabits, { habitStreak } from '../hooks/useHabits.js'
import { dateKey, daysAgo, todayKey } from '../utils/date.js'

const HEATMAP_WEEKS = 12

function Summary({ icon: Icon, label, value, tint }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-[var(--radius-card)] bg-white/80 p-3 shadow-sm ring-1 ring-lavender-100 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
      <span className={`rounded-xl p-2 sm:p-2.5 ${tint}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xl font-semibold leading-tight">{value}</p>
        <p className="text-xs text-ink/60">{label}</p>
      </div>
    </div>
  )
}

// Colour for a heatmap square, based on the share of habits done that day.
function heatClass(ratio) {
  if (ratio === null) return 'bg-transparent'
  if (ratio === 0) return 'bg-lavender-50 ring-1 ring-inset ring-lavender-100'
  if (ratio < 0.34) return 'bg-lavender-200'
  if (ratio < 0.67) return 'bg-lavender-300'
  if (ratio < 1) return 'bg-lavender-400'
  return 'bg-blush-400'
}

export default function Habits() {
  const { habits, doneByDay, isDone, toggle, doneCount, addHabit, saveHabit, deleteHabit } = useHabits()
  // null = form closed, 'new' = adding, or the habit being edited.
  const [editing, setEditing] = useState(null)
  const today = todayKey()

  // The last 7 days, oldest first, ending today.
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = daysAgo(6 - i)
    return { key: dateKey(d), letter: d.toLocaleDateString(undefined, { weekday: 'narrow' }), num: d.getDate(), isToday: i === 6 }
  })

  const doneTodayCount = doneCount(today)
  const streaks = Object.fromEntries(habits.map((h) => [h.id, habitStreak(h.id, doneByDay)]))
  const bestStreak = Math.max(0, ...Object.values(streaks))
  const weekDone = week.reduce((s, d) => s + doneCount(d.key), 0)
  const weekPct = habits.length ? Math.round((weekDone / (habits.length * 7)) * 100) : 0

  // Heatmap: columns are weeks (Mon–Sun), the last column holds today.
  const mondayOffset = (new Date().getDay() + 6) % 7 // days since this Monday
  const heatmap = Array.from({ length: HEATMAP_WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const ago = (HEATMAP_WEEKS - 1 - w) * 7 + mondayOffset - d
      if (ago < 0) return { key: `future-${w}-${d}`, ratio: null }
      const date = daysAgo(ago)
      const key = dateKey(date)
      return {
        key,
        ratio: habits.length ? doneCount(key) / habits.length : 0,
        label: `${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}: ${doneCount(key)}/${habits.length} habits`,
      }
    }),
  )

  const save = (fields) => {
    if (editing === 'new') addHabit(fields)
    else saveHabit(editing.id, fields)
    setEditing(null)
  }

  const remove = (habit) => {
    if (window.confirm(`Delete the habit "${habit.label}"? Its history will be hidden too.`)) deleteHabit(habit.id)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-lavender-700 sm:text-3xl">Habits 🌿</h1>
          <p className="mt-1 text-ink/70">Tiny daily actions, big gentle change.</p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="flex items-center gap-2 rounded-xl bg-lavender-500 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-lavender-600"
        >
          <Plus className="h-4 w-4" /> New habit
        </button>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-3 sm:gap-4">
        <Summary icon={CalendarCheck} label="Done today" value={`${doneTodayCount}/${habits.length}`} tint="bg-lavender-100 text-lavender-600" />
        <Summary icon={Flame} label="Best streak" value={`${bestStreak}d`} tint="bg-blush-100 text-blush-500" />
        <Summary icon={Percent} label="This week" value={`${weekPct}%`} tint="bg-cream-200 text-lavender-700" />
      </div>

      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Habit list */}
        <div className="space-y-3 lg:col-span-2">
          {habits.length === 0 && (
            <div className="rounded-[var(--radius-card)] bg-white/70 p-10 text-center ring-1 ring-lavender-100">
              <p className="text-4xl">🌱</p>
              <p className="mt-3 font-medium">No habits yet</p>
              <p className="mt-1 text-sm text-ink/60">Start with one tiny habit you can do every day.</p>
              <button onClick={() => setEditing('new')} className="mt-4 rounded-xl bg-lavender-100 px-4 py-2 text-sm font-medium text-lavender-700 hover:bg-lavender-200">
                Add a habit
              </button>
            </div>
          )}

          {habits.map((h) => {
            const doneNow = isDone(h.id, today)
            return (
              <article key={h.id} className={`rounded-[var(--radius-card)] bg-white/85 p-4 shadow-sm ring-1 transition sm:p-5 ${doneNow ? 'ring-lavender-200' : 'ring-lavender-100'}`}>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggle(h.id, today)}
                    aria-label={doneNow ? `Untick ${h.label} for today` : `Tick ${h.label} for today`}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl transition ${
                      doneNow ? 'bg-gradient-to-br from-lavender-400 to-blush-400 text-white shadow-sm' : 'bg-cream-100 hover:bg-lavender-50'
                    }`}
                  >
                    {doneNow ? <Check className="h-5 w-5" strokeWidth={3} /> : h.emoji}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`font-medium leading-snug ${doneNow ? 'text-ink/60' : ''}`}>{h.label}</p>
                    <p className={`mt-0.5 flex items-center gap-1 text-xs ${streaks[h.id] ? 'text-blush-500' : 'text-ink/40'}`}>
                      <Flame className="h-3.5 w-3.5" />
                      {streaks[h.id] ? `${streaks[h.id]} day streak` : 'Start your streak today'}
                    </p>
                  </div>
                  <button onClick={() => setEditing(h)} className="rounded-lg p-1.5 text-ink/40 hover:bg-cream-100 hover:text-ink" aria-label={`Edit ${h.label}`}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => remove(h)} className="rounded-lg p-1.5 text-ink/40 hover:bg-blush-50 hover:text-blush-600" aria-label={`Delete ${h.label}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Last 7 days — tap a day to fix a missed tick */}
                <div className="mt-3 grid grid-cols-7 gap-1.5">
                  {week.map((d) => {
                    const done = isDone(h.id, d.key)
                    return (
                      <button
                        key={d.key}
                        onClick={() => toggle(h.id, d.key)}
                        aria-label={`${h.label} on ${d.key}: ${done ? 'done' : 'not done'}`}
                        aria-pressed={done}
                        className={`flex flex-col items-center rounded-xl py-1.5 text-[10px] transition ${
                          done ? 'bg-lavender-100 text-lavender-700' : 'bg-cream-100 text-ink/60 hover:bg-blush-50'
                        } ${d.isToday ? 'ring-2 ring-blush-200' : ''}`}
                      >
                        <span className="font-medium">{d.letter}</span>
                        <span className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full ${done ? 'bg-lavender-500 text-white' : ''}`}>
                          {done ? <Check className="h-3 w-3" strokeWidth={3} /> : d.num}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </article>
            )
          })}
        </div>

        {/* Heatmap */}
        <Card title="Last 12 weeks">
          <div className="flex gap-1.5">
            <div className="flex flex-col justify-between py-0.5 text-[9px] text-ink/40">
              <span>Mon</span>
              <span>Thu</span>
              <span>Sun</span>
            </div>
            <div className="grid flex-1 grid-flow-col grid-rows-7 gap-1">
              {heatmap.flat().map((cell) => (
                <div key={cell.key} title={cell.label} className={`aspect-square rounded-[4px] ${heatClass(cell.ratio)}`} />
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-end gap-1 text-[10px] text-ink/50">
            Less
            {[0, 0.2, 0.5, 0.8, 1].map((r) => (
              <span key={r} className={`h-3 w-3 rounded-[3px] ${heatClass(r)}`} />
            ))}
            All done
          </div>
          <p className="mt-4 rounded-xl bg-cream-50 p-3 text-xs text-ink/60">
            Missed ticking a habit? Tap any day in a habit’s week row to fix it.
          </p>
        </Card>
      </div>

      {editing && <HabitForm habit={editing === 'new' ? null : editing} onSave={save} onClose={() => setEditing(null)} />}
    </div>
  )
}
