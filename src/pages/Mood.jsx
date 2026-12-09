import { useState } from 'react'
import { ChevronLeft, ChevronRight, Smile, CalendarHeart, Heart, Sparkles } from 'lucide-react'
import Card from '../components/Card.jsx'
import MoodCheckIn from '../components/MoodCheckIn.jsx'
import useMood from '../hooks/useMood.js'
import { moods, moodColors, moodFactors } from '../data/sample.js'
import { dateKey, daysAgo, todayKey } from '../utils/date.js'

const TREND_DAYS = 30

function Summary({ icon: Icon, label, value, tint }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-[var(--radius-card)] bg-white/80 p-3 shadow-sm ring-1 ring-lavender-100 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
      <span className={`rounded-xl p-2 sm:p-2.5 ${tint}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xl font-semibold leading-tight">{value}</p>
        <p className="text-xs text-ink/60">{label}</p>
      </div>
    </div>
  )
}

const avg = (list) => (list.length ? list.reduce((s, x) => s + x, 0) / list.length : null)
const moodFor = (value) => moods[Math.round(value) - 1]

export default function Mood() {
  const { entryFor, moodOf, saveEntry, clearEntry, entries } = useMood()
  const today = todayKey()
  const [selected, setSelected] = useState(today)
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return { y: d.getFullYear(), m: d.getMonth() }
  })

  // ---- Stats ----
  const recent = entries.filter((e) => e.key >= dateKey(daysAgo(TREND_DAYS - 1)))
  const recentAvg = avg(recent.map((e) => e.value))
  const now = new Date()
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const loggedThisMonth = entries.filter((e) => e.key.startsWith(monthPrefix)).length

  const feelingCounts = {}
  recent.forEach((e) => e.feelings.forEach((f) => (feelingCounts[f] = (feelingCounts[f] ?? 0) + 1)))
  const topFeeling = Object.entries(feelingCounts).sort((a, b) => b[1] - a[1])[0]?.[0]

  let streak = 0
  for (let i = 0; i < 366; i++) {
    if (moodOf(dateKey(daysAgo(i)))) streak++
    else if (i > 0) break
  }

  // ---- Calendar (weeks start on Monday) ----
  const first = new Date(month.y, month.m, 1)
  const daysInMonth = new Date(month.y, month.m + 1, 0).getDate()
  const blanks = (first.getDay() + 6) % 7
  const cells = [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.y, month.m, i + 1)),
  ]
  const isCurrentMonth = month.y === now.getFullYear() && month.m === now.getMonth()
  const shiftMonth = (delta) =>
    setMonth(({ y, m }) => {
      const d = new Date(y, m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })

  // ---- 30-day trend ----
  const trend = Array.from({ length: TREND_DAYS }, (_, i) => {
    const d = daysAgo(TREND_DAYS - 1 - i)
    return { key: dateKey(d), value: moodOf(dateKey(d)), d }
  })
  const W = 300
  const H = 110
  const x = (i) => (i / (TREND_DAYS - 1)) * W
  const y = (v) => H - 8 - ((v - 1) / 4) * (H - 16)
  const points = trend.filter((t) => t.value).map((t) => [x(trend.indexOf(t)), y(t.value)])
  const linePath = points.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join(' ')

  // ---- Insights: which factors go with better or harder days ----
  const insights = moodFactors
    .map((f) => {
      const days = recent.filter((e) => e.factors.includes(f.label))
      return { ...f, count: days.length, avg: avg(days.map((e) => e.value)) }
    })
    .filter((f) => f.count >= 2)
    .sort((a, b) => b.avg - a.avg)

  const selectedDate = new Date(selected + 'T00:00')
  const selectedLabel = selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-lavender-700 sm:text-3xl">Mood 🌈</h1>
        <p className="mt-1 text-ink/70">Notice how you feel — every feeling is welcome here.</p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Summary
          icon={Smile}
          label="30-day average"
          value={recentAvg ? `${moodFor(recentAvg).emoji} ${recentAvg.toFixed(1)}` : '—'}
          tint="bg-lavender-100 text-lavender-600"
        />
        <Summary icon={CalendarHeart} label="Days logged this month" value={loggedThisMonth} tint="bg-blush-100 text-blush-500" />
        <Summary icon={Heart} label="Top feeling (30 days)" value={topFeeling ?? '—'} tint="bg-cream-200 text-lavender-700" />
        <Summary icon={Sparkles} label="Check-in streak" value={`${streak}d`} tint="bg-blush-50 text-blush-600" />
      </div>

      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-2">
          <MoodCheckIn
            key={selected}
            dayLabel={selectedLabel}
            isToday={selected === today}
            entry={entryFor(selected)}
            onSave={(fields) => saveEntry(selected, fields)}
            onClear={() => clearEntry(selected)}
          />
          {selected !== today && (
            <button onClick={() => setSelected(today)} className="mt-2 w-full text-center text-xs font-medium text-lavender-600 hover:text-lavender-700">
              ← Back to today
            </button>
          )}
        </div>

        <div className="min-w-0 space-y-4 sm:space-y-6 lg:col-span-3">
          {/* Calendar */}
          <Card
            title={first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            action={
              <div className="flex gap-1">
                <button onClick={() => shiftMonth(-1)} className="rounded-lg p-1.5 text-ink/60 hover:bg-cream-100" aria-label="Previous month">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => shiftMonth(1)}
                  disabled={isCurrentMonth}
                  className="rounded-lg p-1.5 text-ink/60 hover:bg-cream-100 disabled:opacity-30"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            }
          >
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                <span key={i} className="pb-1 text-[11px] font-medium text-ink/40">{d}</span>
              ))}
              {cells.map((d, i) => {
                if (!d) return <span key={`b${i}`} />
                const key = dateKey(d)
                const value = moodOf(key)
                const future = key > today
                return (
                  <button
                    key={key}
                    disabled={future}
                    onClick={() => setSelected(key)}
                    aria-label={`${d.toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}: ${value ? moods[value - 1].label : 'no check-in'}`}
                    className={`flex aspect-square flex-col items-center justify-center rounded-xl text-xs transition disabled:cursor-default disabled:opacity-30 ${
                      value ? moodColors[value] : 'bg-cream-50 hover:bg-lavender-50'
                    } ${key === selected ? 'ring-2 ring-lavender-500' : key === today ? 'ring-2 ring-blush-300' : ''}`}
                  >
                    {value ? <span className="text-base leading-none sm:text-lg">{moods[value - 1].emoji}</span> : null}
                    <span className={`${value ? 'text-[9px] text-ink/60' : 'text-ink/60'}`}>{d.getDate()}</span>
                  </button>
                )
              })}
            </div>
            <p className="mt-3 text-xs text-ink/50">Tap a day to view, add or change its check-in.</p>
          </Card>

          {/* Trend */}
          <Card title="Last 30 days">
            {points.length < 2 ? (
              <p className="rounded-xl bg-cream-50 p-4 text-sm text-ink/60">Check in on a few days and your mood trend will appear here 📈</p>
            ) : (
              <div className="flex gap-2">
                <div className="flex flex-col justify-between py-0.5 text-base leading-none">
                  {[...moods].reverse().map((m) => (
                    <span key={m.value} title={m.label}>{m.emoji}</span>
                  ))}
                </div>
                <svg viewBox={`0 0 ${W} ${H}`} className="h-32 w-full flex-1" preserveAspectRatio="none" role="img" aria-label="Mood over the last 30 days">
                  <defs>
                    <linearGradient id="moodFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-blush-300)" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="var(--color-lavender-200)" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>
                  {[1, 2, 3, 4, 5].map((v) => (
                    <line key={v} x1="0" x2={W} y1={y(v)} y2={y(v)} stroke="var(--color-lavender-100)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                  ))}
                  <path d={`${linePath} L${points.at(-1)[0]},${H} L${points[0][0]},${H} Z`} fill="url(#moodFill)" />
                  <path d={linePath} fill="none" stroke="var(--color-lavender-500)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
            )}
            {points.length >= 2 && (
              <div className="mt-1 flex justify-between pl-7 text-[10px] text-ink/40">
                <span>{trend[0].d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                <span>Today</span>
              </div>
            )}
          </Card>

          {/* Insights */}
          <Card title="Gentle insights ✨">
            {insights.length === 0 ? (
              <p className="rounded-xl bg-cream-50 p-4 text-sm text-ink/60">
                When you tag what affected your mood, you’ll start to see which things lift you up. (Needs at least 2 check-ins per factor.)
              </p>
            ) : (
              <ul className="space-y-2.5">
                {insights.map((f) => (
                  <li key={f.label} className="flex items-center gap-3">
                    <span className="w-28 shrink-0 text-sm">
                      {f.emoji} {f.label}
                    </span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-lavender-50">
                      <div className="h-full rounded-full bg-gradient-to-r from-lavender-300 to-blush-300" style={{ width: `${(f.avg / 5) * 100}%` }} />
                    </div>
                    <span className="w-14 shrink-0 text-right text-xs text-ink/60">
                      {moodFor(f.avg).emoji} {f.avg.toFixed(1)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {insights.length > 0 && (
              <p className="mt-3 text-xs text-ink/50">Average mood on days when each thing affected you (last 30 days).</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
