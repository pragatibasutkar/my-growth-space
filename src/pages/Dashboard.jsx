import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Flame, Target, BookHeart, CheckCircle2, Quote, ArrowRight } from 'lucide-react'
import Card from '../components/Card.jsx'
import useGoals, { goalProgress } from '../hooks/useGoals.js'
import useHabits from '../hooks/useHabits.js'
import useJournal from '../hooks/useJournal.js'
import useMood from '../hooks/useMood.js'
import useRoutine, { toMinutes, formatTime, useNowMinutes } from '../hooks/useRoutine.js'
import { moods, affirmations } from '../data/sample.js'
import { dateKey, todayKey } from '../utils/date.js'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function StatCard({ icon: Icon, label, value, tint }) {
  return (
    <div className="flex items-center gap-3 rounded-[var(--radius-card)] bg-white/80 p-4 shadow-sm ring-1 ring-lavender-100">
      <span className={`rounded-xl p-2.5 ${tint}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xl font-semibold leading-tight">{value}</p>
        <p className="truncate text-xs text-ink/60">{label}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const today = todayKey()
  const { habits, doneByDay, toggle } = useHabits()
  const { moodOf, setMood } = useMood()
  const { entries, addEntry } = useJournal()
  const [note, setNote] = useState('')
  const { goals } = useGoals()
  const routine = useRoutine()
  const nowMin = useNowMinutes()
  const routineToday = routine.itemsFor(new Date())
  const routineDone = routineToday.filter((it) => routine.isDone(it.id, today)).length
  const upNext = routineToday.find((it) => !routine.isDone(it.id, today) && toMinutes(it.time) + Math.max(it.duration, 1) > nowMin)

  const doneToday = (doneByDay[today] ?? []).filter((id) => habits.some((h) => h.id === id))
  const todayMood = moodOf(today)

  const toggleHabit = (id) => toggle(id, today)

  const saveNote = (e) => {
    e.preventDefault()
    if (!note.trim()) return
    addEntry({ title: 'Proud moment', text: note.trim(), tags: ['Win'] })
    setNote('')
  }

  // Count back from today while every habit was completed (today counts once it's started).
  let streak = 0
  for (let i = 0; i < 365; i++) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const done = doneByDay[dateKey(d)] ?? []
    if (done.length > 0) streak++
    else if (i > 0) break
  }

  const activeGoals = goals.filter((g) => !g.completed)
  const avgGoal = activeGoals.length
    ? Math.round(activeGoals.reduce((s, g) => s + goalProgress(g), 0) / activeGoals.length)
    : 0
  const habitPct = habits.length ? Math.round((doneToday.length / habits.length) * 100) : 0

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const key = dateKey(d)
    return {
      day: d.toLocaleDateString(undefined, { weekday: 'short' }),
      value: moodOf(key),
      isToday: i === 6,
    }
  })

  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000)
  const affirmation = affirmations[dayOfYear % affirmations.length]

  return (
    <div className="mx-auto max-w-6xl">
      {/* Greeting */}
      <div className="mb-6">
        <p className="text-sm text-ink/60">
          {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-lavender-700 sm:text-3xl">{greeting()} ✨</h1>
        <p className="mt-1 text-ink/70">Here’s your growth space for today.</p>
        {routineToday.length > 0 && (
          <Link
            to="/routine"
            className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm shadow-sm ring-1 ring-lavender-100 transition hover:ring-lavender-300"
          >
            <span className="shrink-0 font-medium text-lavender-600">{upNext ? 'Up next' : 'Routine'}</span>
            <span className="truncate text-ink/80">
              {upNext
                ? `${upNext.emoji} ${upNext.label} · ${formatTime(upNext.time)}`
                : routineDone === routineToday.length
                  ? `All ${routineToday.length} steps done today 🎉`
                  : 'Nothing else planned today 🌙'}
            </span>
            <span className="shrink-0 text-xs text-ink/50">{routineDone}/{routineToday.length}</span>
            <ArrowRight className="h-4 w-4 shrink-0 text-lavender-500" />
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={CheckCircle2} label="Habits today" value={`${doneToday.length}/${habits.length}`} tint="bg-lavender-100 text-lavender-600" />
        <StatCard icon={Flame} label="Day streak" value={streak} tint="bg-blush-100 text-blush-500" />
        <StatCard icon={Target} label="Avg goal progress" value={`${avgGoal}%`} tint="bg-cream-200 text-lavender-700" />
        <StatCard icon={BookHeart} label="Journal entries" value={entries.length} tint="bg-blush-50 text-blush-600" />
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Habits */}
        <Card
          title="Today’s habits"
          className="lg:col-span-2"
          action={<span className="text-sm font-medium text-lavender-600">{habitPct}% done</span>}
        >
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-lavender-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-lavender-400 to-blush-400 transition-all duration-500"
              style={{ width: `${habitPct}%` }}
            />
          </div>
          {habits.length === 0 && (
            <p className="rounded-xl bg-cream-50 p-4 text-sm text-ink/60">
              No habits yet. <Link to="/habits" className="font-medium text-lavender-600">Add a habit →</Link>
            </p>
          )}
          <ul className="space-y-2">
            {habits.map((h) => {
              const done = doneToday.includes(h.id)
              return (
                <li key={h.id}>
                  <button
                    onClick={() => toggleHabit(h.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                      done ? 'bg-lavender-50' : 'hover:bg-cream-100'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        done ? 'border-lavender-500 bg-lavender-500 text-white' : 'border-lavender-200'
                      }`}
                    >
                      {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                    <span className="text-lg">{h.emoji}</span>
                    <span className={`text-sm ${done ? 'text-ink/50 line-through' : ''}`}>{h.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>

        {/* Mood */}
        <Card title="How are you feeling?">
          <div className="flex justify-between gap-1">
            {moods.map((m) => (
              <button
                key={m.value}
                onClick={() => setMood(today, m.value)}
                title={m.label}
                className={`flex flex-1 flex-col items-center rounded-xl py-2 text-2xl transition ${
                  todayMood === m.value ? 'scale-110 bg-blush-100 ring-2 ring-blush-300' : 'hover:bg-cream-100'
                }`}
              >
                {m.emoji}
                <span className="mt-1 text-[10px] text-ink/60">{m.label}</span>
              </button>
            ))}
          </div>

          <p className="mb-2 mt-6 text-xs font-medium uppercase tracking-wide text-ink/50">This week</p>
          <div className="flex h-28 items-end justify-between gap-2">
            {week.map((d, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-20 w-full items-end">
                  <div
                    title={d.value ? moods[d.value - 1].label : 'No check-in'}
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      !d.value
                        ? 'bg-lavender-100'
                        : d.isToday
                          ? 'bg-gradient-to-t from-blush-300 to-blush-200'
                          : 'bg-gradient-to-t from-lavender-300 to-lavender-200'
                    }`}
                    style={{ height: d.value ? `${d.value * 20}%` : '4px' }}
                  />
                </div>
                <span className={`text-[10px] ${d.isToday ? 'font-semibold text-blush-500' : 'text-ink/50'}`}>{d.day}</span>
              </div>
            ))}
          </div>
          <Link to="/mood" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-lavender-600 hover:text-lavender-700">
            Add feelings & notes <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>

        {/* Goals */}
        <Card
          title="Goals in progress"
          className="lg:col-span-2"
          action={
            <Link to="/goals" className="flex items-center gap-1 text-sm font-medium text-lavender-600 hover:text-lavender-700">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          }
        >
          {activeGoals.length === 0 && (
            <p className="rounded-xl bg-cream-50 p-4 text-sm text-ink/60">
              No active goals yet.{' '}
              <Link to="/goals" className="font-medium text-lavender-600">Add your first goal →</Link>
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {activeGoals.slice(0, 4).map((g) => (
              <Link to="/goals" key={g.id} className="rounded-xl bg-cream-50 p-4 ring-1 ring-cream-200 transition hover:ring-lavender-200">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{g.title}</p>
                  <span className="shrink-0 rounded-full bg-lavender-100 px-2 py-0.5 text-[10px] font-medium text-lavender-600">
                    {g.category}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-lavender-100">
                    <div className="h-full rounded-full bg-gradient-to-r from-lavender-400 to-blush-300" style={{ width: `${goalProgress(g)}%` }} />
                  </div>
                  <span className="text-xs font-medium text-ink/70">{goalProgress(g)}%</span>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        {/* Affirmation + journal */}
        <div className="flex flex-col gap-4 sm:gap-6">
          <section className="rounded-[var(--radius-card)] bg-gradient-to-br from-lavender-200 via-lavender-100 to-blush-200 p-6 shadow-sm">
            <Quote className="h-6 w-6 text-lavender-500" />
            <p className="mt-3 text-lg font-medium leading-snug text-lavender-700">{affirmation}</p>
            <p className="mt-3 text-xs text-lavender-600/80">Affirmation of the day</p>
          </section>

          <Card title="Quick reflection">
            <form onSubmit={saveNote}>
              <label htmlFor="note" className="text-sm text-ink/70">
                What’s one thing you’re proud of today?
              </label>
              <textarea
                id="note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Write a few words…"
                className="mt-2 w-full resize-none rounded-xl border border-lavender-100 bg-cream-50 p-3 text-sm outline-none transition placeholder:text-ink/40 focus:border-lavender-300 focus:ring-2 focus:ring-lavender-100"
              />
              <button
                type="submit"
                disabled={!note.trim()}
                className="mt-2 w-full rounded-xl bg-lavender-500 py-2.5 text-sm font-medium text-white transition hover:bg-lavender-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save to journal
              </button>
            </form>
            {entries[0] && (
              <p className="mt-3 line-clamp-2 text-xs text-ink/60">
                <span className="font-medium text-blush-500">Last entry:</span> {entries[0].text}
              </p>
            )}
            <Link to="/journal" className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-lavender-600 hover:text-lavender-700">
              Open journal <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  )
}
