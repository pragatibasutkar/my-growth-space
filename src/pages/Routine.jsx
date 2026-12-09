import { useState } from 'react'
import { Plus, Check, Pencil, Trash2, ListChecks, Clock, CalendarRange } from 'lucide-react'
import Card from '../components/Card.jsx'
import RoutineForm from '../components/RoutineForm.jsx'
import useRoutine, { periods, periodOf, toMinutes, formatTime, formatDuration, useNowMinutes } from '../hooks/useRoutine.js'
import { weekdayChips } from '../data/sample.js'
import { dateKey, daysAgo, todayKey } from '../utils/date.js'

function Summary({ icon: Icon, label, value, tint }) {
  return (
    <div className="flex h-full min-w-0 flex-col items-start gap-2 rounded-[var(--radius-card)] bg-white/80 p-3 shadow-sm ring-1 ring-lavender-100 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
      <span className={`rounded-xl p-2 sm:p-2.5 ${tint}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 max-w-full">
        <p className="truncate text-lg font-semibold leading-tight sm:text-xl">{value}</p>
        <p className="text-xs text-ink/60">{label}</p>
      </div>
    </div>
  )
}

const daysLabel = (days) => {
  if (!days.length) return null
  const key = [...days].sort().join(',')
  if (key === '1,2,3,4,5') return 'Weekdays'
  if (key === '0,6') return 'Weekends'
  return weekdayChips.filter((w) => days.includes(w.day)).map((w) => w.label).join(', ')
}

export default function Routine() {
  const { items, itemsFor, isDone, toggle, addItem, saveItem, deleteItem } = useRoutine()
  const now = useNowMinutes()
  const today = todayKey()
  const [selectedKey, setSelectedKey] = useState(today)
  // null = form closed, 'new' = adding, or the item being edited.
  const [editing, setEditing] = useState(null)

  // This week, Monday to Sunday.
  const mondayOffset = (new Date().getDay() + 6) % 7
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = daysAgo(mondayOffset - i)
    const key = dateKey(date)
    const planned = itemsFor(date)
    const done = planned.filter((it) => isDone(it.id, key)).length
    return { date, key, planned, done, pct: planned.length ? Math.round((done / planned.length) * 100) : 0, future: key > today }
  })

  const selected = week.find((d) => d.key === selectedKey) ?? week.find((d) => d.key === today)
  const isToday = selected.key === today
  const canTick = !selected.future

  const todayInfo = week.find((d) => d.key === today)
  const upNext = todayInfo.planned.find((it) => !isDone(it.id, today) && toMinutes(it.time) + Math.max(it.duration, 1) > now)
  const pastDays = week.filter((d) => !d.future)
  const weekPlanned = pastDays.reduce((s, d) => s + d.planned.length, 0)
  const weekPct = weekPlanned ? Math.round((pastDays.reduce((s, d) => s + d.done, 0) / weekPlanned) * 100) : 0

  const save = (fields) => {
    if (editing === 'new') addItem(fields)
    else saveItem(editing.id, fields)
    setEditing(null)
  }

  const remove = (item) => {
    if (window.confirm(`Remove "${item.label}" from your routine?`)) deleteItem(item.id)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-lavender-700 sm:text-3xl">Daily Routine ⏰</h1>
          <p className="mt-1 text-ink/70">A gentle rhythm for your day — move through it one step at a time.</p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="flex items-center gap-2 rounded-xl bg-lavender-500 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-lavender-600"
        >
          <Plus className="h-4 w-4" /> Add to routine
        </button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {/* On phones "Up next" gets the full width so its name isn't cut off. */}
        <div className="col-span-2 min-w-0 sm:order-2 sm:col-span-1">
          <Summary
            icon={Clock}
            label={upNext ? `Up next · ${formatTime(upNext.time)}` : 'Up next'}
            value={upNext ? `${upNext.emoji} ${upNext.label}` : todayInfo.done === todayInfo.planned.length ? 'All done 🎉' : 'Rest time 🌙'}
            tint="bg-blush-100 text-blush-500"
          />
        </div>
        <div className="min-w-0 sm:order-1">
          <Summary icon={ListChecks} label="Done today" value={`${todayInfo.done}/${todayInfo.planned.length}`} tint="bg-lavender-100 text-lavender-600" />
        </div>
        <div className="min-w-0 sm:order-3">
          <Summary icon={CalendarRange} label="This week" value={`${weekPct}%`} tint="bg-cream-200 text-lavender-700" />
        </div>
      </div>

      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          {/* Day picker for this week */}
          <div className="grid grid-cols-7 gap-1.5 rounded-[var(--radius-card)] bg-white/80 p-2 shadow-sm ring-1 ring-lavender-100">
            {week.map((d) => {
              const active = d.key === selected.key
              return (
                <button
                  key={d.key}
                  onClick={() => setSelectedKey(d.key)}
                  aria-pressed={active}
                  aria-label={d.date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                  className={`flex flex-col items-center rounded-xl py-2 text-xs transition ${
                    active ? 'bg-lavender-500 text-white shadow-sm' : d.key === today ? 'bg-blush-50 text-blush-600' : 'text-ink/60 hover:bg-cream-100'
                  }`}
                >
                  <span className="font-medium">{d.date.toLocaleDateString(undefined, { weekday: 'short' })}</span>
                  <span className="text-base font-semibold">{d.date.getDate()}</span>
                  <span className={`mt-0.5 h-1 w-6 overflow-hidden rounded-full ${active ? 'bg-white/30' : 'bg-lavender-100'}`}>
                    <span className={`block h-full rounded-full ${active ? 'bg-white' : 'bg-lavender-400'}`} style={{ width: `${d.pct}%` }} />
                  </span>
                </button>
              )
            })}
          </div>

          {!isToday && (
            <p className="rounded-xl bg-cream-100 px-4 py-2.5 text-sm text-ink/70">
              {selected.future
                ? `Planning ahead: this is ${selected.date.toLocaleDateString(undefined, { weekday: 'long' })}'s routine. You can tick steps off on the day.`
                : `Looking back at ${selected.date.toLocaleDateString(undefined, { weekday: 'long' })}. You can still tick off steps you did.`}
            </p>
          )}

          {selected.planned.length === 0 && (
            <div className="rounded-[var(--radius-card)] bg-white/70 p-10 text-center ring-1 ring-lavender-100">
              <p className="text-4xl">🌤️</p>
              <p className="mt-3 font-medium">Nothing planned for this day</p>
              <p className="mt-1 text-sm text-ink/60">Add a few steps to give your day a gentle shape.</p>
              <button onClick={() => setEditing('new')} className="mt-4 rounded-xl bg-lavender-100 px-4 py-2 text-sm font-medium text-lavender-700 hover:bg-lavender-200">
                Add a step
              </button>
            </div>
          )}

          {periods.map((p) => {
            const list = selected.planned.filter((it) => periodOf(it.time) === p.id)
            if (!list.length) return null
            const done = list.filter((it) => isDone(it.id, selected.key)).length
            return (
              <Card key={p.id} title={`${p.emoji} ${p.label}`} action={<span className="text-sm font-medium text-lavender-600">{done}/{list.length}</span>}>
                <ol className="relative">
                  {list.map((it, idx) => {
                    const ticked = isDone(it.id, selected.key)
                    const start = toMinutes(it.time)
                    const isNow = isToday && start <= now && now < start + Math.max(it.duration, 1)
                    const isNext = isToday && !isNow && upNext?.id === it.id
                    const repeat = daysLabel(it.days)
                    return (
                      <li key={it.id} className="group relative flex gap-3 pb-3 last:pb-0">
                        {/* time column + connecting line */}
                        <div className="hidden w-16 shrink-0 flex-col items-end pt-2.5 sm:flex">
                          <span className={`text-xs font-medium ${isNow ? 'text-blush-600' : 'text-ink/50'}`}>{formatTime(it.time)}</span>
                        </div>
                        <div className="relative flex flex-col items-center">
                          <button
                            onClick={() => toggle(it.id, selected.key)}
                            disabled={!canTick}
                            aria-label={ticked ? `Untick ${it.label}` : `Tick ${it.label}`}
                            aria-pressed={ticked}
                            className={`z-10 mt-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition disabled:cursor-not-allowed ${
                              ticked
                                ? 'border-lavender-500 bg-lavender-500 text-white'
                                : isNow
                                  ? 'border-blush-400 bg-blush-50'
                                  : 'border-lavender-200 bg-white hover:border-lavender-400'
                            }`}
                          >
                            {ticked && <Check className="h-4 w-4" strokeWidth={3} />}
                          </button>
                          {idx < list.length - 1 && <span className="absolute top-9 bottom-[-0.25rem] w-0.5 bg-lavender-100" />}
                        </div>
                        <div
                          className={`flex min-w-0 flex-1 items-center gap-2 rounded-xl px-2 py-2 transition sm:gap-3 sm:px-3 ${
                            isNow ? 'bg-blush-50 ring-1 ring-blush-200' : ticked ? 'bg-lavender-50/60' : 'hover:bg-cream-50'
                          }`}
                        >
                          <span className="text-xl">{it.emoji}</span>
                          <div className="min-w-0 flex-1">
                            <p className={`text-sm font-medium ${ticked ? 'text-ink/50 line-through' : ''}`}>{it.label}</p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink/50">
                              <span className={`font-medium sm:hidden ${isNow ? 'text-blush-600' : 'text-ink/60'}`}>{formatTime(it.time)}</span>
                              {formatDuration(it.duration) && <span>{formatDuration(it.duration)}</span>}
                              {repeat && <span className="rounded-full bg-cream-200 px-1.5 py-px text-lavender-700">{repeat}</span>}
                              {isNow && <span className="rounded-full bg-blush-300 px-1.5 py-px font-medium text-white">Now</span>}
                              {isNext && <span className="rounded-full bg-lavender-100 px-1.5 py-px font-medium text-lavender-700">Up next</span>}
                            </p>
                          </div>
                          <button onClick={() => setEditing(it)} className="rounded-lg p-1.5 text-ink/40 hover:bg-white hover:text-ink sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100" aria-label={`Edit ${it.label}`}>
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button onClick={() => remove(it)} className="rounded-lg p-1.5 text-ink/40 hover:bg-white hover:text-blush-600 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100" aria-label={`Delete ${it.label}`}>
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ol>
              </Card>
            )
          })}
        </div>

        {/* Right column */}
        <div className="min-w-0 space-y-4 sm:space-y-6">
          <Card title="This week">
            <div className="flex h-32 items-end justify-between gap-2">
              {week.map((d) => (
                <button key={d.key} onClick={() => setSelectedKey(d.key)} className="flex flex-1 flex-col items-center gap-1" aria-label={`${d.date.toLocaleDateString(undefined, { weekday: 'long' })}: ${d.future ? 'upcoming' : `${d.pct}% done`}`}>
                  <span className="text-[10px] text-ink/50">{d.future ? '' : `${d.pct}%`}</span>
                  <span className="flex h-20 w-full items-end">
                    <span
                      className={`w-full rounded-t-lg transition-all duration-500 ${
                        d.future ? 'bg-cream-200' : d.key === today ? 'bg-gradient-to-t from-blush-300 to-blush-200' : 'bg-gradient-to-t from-lavender-300 to-lavender-200'
                      }`}
                      style={{ height: d.future || !d.pct ? '4px' : `${d.pct}%` }}
                    />
                  </span>
                  <span className={`text-[10px] ${d.key === today ? 'font-semibold text-blush-500' : 'text-ink/50'}`}>
                    {d.date.toLocaleDateString(undefined, { weekday: 'short' })}
                  </span>
                </button>
              ))}
            </div>
          </Card>

          <Card title="Your routine">
            <p className="text-sm text-ink/70">
              {items.length} steps in total · {items.filter((i) => !i.days.length).length} every day
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-ink/60">
              {periods.map((p) => (
                <li key={p.id} className="flex justify-between rounded-lg bg-cream-50 px-3 py-2">
                  <span>{p.emoji} {p.label}</span>
                  <span>{selected.planned.filter((it) => periodOf(it.time) === p.id).length} on {isToday ? 'today' : selected.date.toLocaleDateString(undefined, { weekday: 'short' })}</span>
                </li>
              ))}
            </ul>
          </Card>

          <section className="rounded-[var(--radius-card)] bg-gradient-to-br from-lavender-100 to-blush-100 p-5 text-sm shadow-sm">
            <p className="font-medium text-lavender-700">Routine tips 🌷</p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-ink/70">
              <li>Anchor new steps to ones you already do.</li>
              <li>Missed a step? Just pick up at the next one.</li>
              <li>Keep evenings calm — fewer screens, more rest.</li>
            </ul>
          </section>
        </div>
      </div>

      {editing && (
        <RoutineForm
          item={editing === 'new' ? null : editing}
          defaultDay={selected.date.getDay()}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
