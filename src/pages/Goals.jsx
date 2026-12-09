import { useState } from 'react'
import { Plus, Target, Trophy, TrendingUp } from 'lucide-react'
import GoalCard from '../components/GoalCard.jsx'
import GoalForm from '../components/GoalForm.jsx'
import useGoals, { goalProgress } from '../hooks/useGoals.js'
import { goalCategories } from '../data/sample.js'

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

const pill = (active) =>
  `shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
    active ? 'bg-lavender-500 text-white shadow-sm' : 'bg-white/80 text-ink/70 ring-1 ring-lavender-100 hover:bg-lavender-50'
  }`

export default function Goals() {
  const actions = useGoals()
  const { goals } = actions
  const [status, setStatus] = useState('active')
  const [category, setCategory] = useState('All')
  // null = form closed, 'new' = adding, or the goal being edited.
  const [editing, setEditing] = useState(null)

  const active = goals.filter((g) => !g.completed)
  const achieved = goals.filter((g) => g.completed)
  const avg = active.length ? Math.round(active.reduce((s, g) => s + goalProgress(g), 0) / active.length) : 0

  const shown = (status === 'active' ? active : achieved).filter((g) => category === 'All' || g.category === category)
  const usedCategories = goalCategories.filter((c) => goals.some((g) => g.category === c))

  const save = (fields) => {
    if (editing === 'new') actions.addGoal(fields)
    else actions.saveGoal(editing.id, fields)
    setEditing(null)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-lavender-700 sm:text-3xl">Goals 🎯</h1>
          <p className="mt-1 text-ink/70">Dream it, break it into steps, and grow toward it.</p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="flex items-center gap-2 rounded-xl bg-lavender-500 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-lavender-600"
        >
          <Plus className="h-4 w-4" /> New goal
        </button>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-3 sm:gap-4">
        <Summary icon={Target} label="Active" value={active.length} tint="bg-lavender-100 text-lavender-600" />
        <Summary icon={Trophy} label="Achieved" value={achieved.length} tint="bg-blush-100 text-blush-500" />
        <Summary icon={TrendingUp} label="Avg progress" value={`${avg}%`} tint="bg-cream-200 text-lavender-700" />
      </div>

      <div className="mb-3 flex gap-2">
        <button onClick={() => setStatus('active')} className={pill(status === 'active')}>Active ({active.length})</button>
        <button onClick={() => setStatus('achieved')} className={pill(status === 'achieved')}>Achieved ({achieved.length})</button>
      </div>
      {usedCategories.length > 1 && (
        <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {['All', ...usedCategories].map((c) => (
            <button key={c} onClick={() => setCategory(c)} className={`${pill(category === c)} !py-1 text-xs`}>
              {c}
            </button>
          ))}
        </div>
      )}

      {shown.length === 0 ? (
        <div className="rounded-[var(--radius-card)] bg-white/70 p-10 text-center ring-1 ring-lavender-100">
          <p className="text-4xl">{status === 'active' ? '🌱' : '🏆'}</p>
          <p className="mt-3 font-medium">
            {status === 'active' ? 'No active goals here yet' : 'No achieved goals yet'}
          </p>
          <p className="mt-1 text-sm text-ink/60">
            {status === 'active' ? 'Start with one small, meaningful goal.' : 'Your wins will show up here. Keep going!'}
          </p>
          {status === 'active' && (
            <button onClick={() => setEditing('new')} className="mt-4 rounded-xl bg-lavender-100 px-4 py-2 text-sm font-medium text-lavender-700 hover:bg-lavender-200">
              Add a goal
            </button>
          )}
        </div>
      ) : (
        <div className="grid items-start gap-4 md:grid-cols-2 sm:gap-5">
          {shown.map((g) => (
            <GoalCard key={g.id} goal={g} actions={actions} onEdit={setEditing} />
          ))}
        </div>
      )}

      {editing && <GoalForm goal={editing === 'new' ? null : editing} onSave={save} onClose={() => setEditing(null)} />}
    </div>
  )
}
