import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useDB, addGoal, addContribution, deleteGoal } from '../lib/db'
import { monthSpend } from '../lib/selectors'
import { formatMoney, today, currentMonth } from '../lib/format'
import { listContainer, listItem } from '../lib/motion'
import { PageHeader, Card, ProgressBar, EmptyState, Field, TextInput, Segmented, Button } from '../components/ui'
import type { Goal } from '../lib/types'

function saved(g: Goal) {
  return g.contributions.reduce((s, c) => s + c.amount, 0)
}

function monthsUntil(date: string | null): number | null {
  if (!date) return null
  const now = new Date()
  const target = new Date(date + 'T00:00:00')
  const months = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth())
  return Math.max(months, 0)
}

function requiredMonthly(g: Goal): number | null {
  const months = monthsUntil(g.targetDate)
  if (months === null || months === 0) return null
  const remaining = Math.max(g.targetAmount - saved(g), 0)
  return Math.ceil(remaining / months)
}

const typeMeta: Record<Goal['type'], { icon: string; label: string }> = {
  custom: { icon: '✦', label: 'Goal' },
  trip: { icon: '✈️', label: 'Trip' },
  emergency: { icon: '🛟', label: 'Emergency fund' },
}

export default function Goals() {
  const db = useDB()
  const [adding, setAdding] = useState(false)
  const [contributingTo, setContributingTo] = useState<string | null>(null)
  const [contribAmt, setContribAmt] = useState('')

  // New-goal form state
  const [name, setName] = useState('')
  const [type, setType] = useState<Goal['type']>('custom')
  const [target, setTarget] = useState('')
  const [date, setDate] = useState('')
  const [destination, setDestination] = useState('')

  // Emergency fund suggestion from average recent monthly spend.
  const emergencySuggestion = Math.round(monthSpend(db, currentMonth()) * 6)

  function save() {
    if (!name.trim() || !Number(target)) return
    addGoal({
      name: name.trim(),
      type,
      targetAmount: Number(target),
      targetDate: date || null,
      priority: 0,
      ...(type === 'trip' && destination ? { destination } : {}),
    })
    setName(''); setTarget(''); setDate(''); setDestination(''); setType('custom'); setAdding(false)
  }

  function contribute(goalId: string) {
    if (Number(contribAmt) > 0) addContribution(goalId, { amount: Number(contribAmt), date: today() })
    setContribAmt(''); setContributingTo(null)
  }

  const sorted = [...db.goals].sort((a, b) => (a.targetDate ?? '9999').localeCompare(b.targetDate ?? '9999'))

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Goals & Trips"
        subtitle="Save toward what you're excited about, together."
        action={
          <button
            onClick={() => setAdding((v) => !v)}
            className="px-4 py-2 rounded-full text-sm font-semibold shrink-0"
            style={{ background: adding ? 'var(--surface-2)' : 'var(--accent-joint)', color: adding ? 'var(--text)' : 'var(--bg)' }}
          >
            {adding ? 'Close' : '+ New'}
          </button>
        }
      />

      <AnimatePresence>
        {adding && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-5">
            <Card className="flex flex-col gap-4 p-5">
              <Field label="Type">
                <Segmented<Goal['type']>
                  value={type}
                  onChange={(t) => {
                    setType(t)
                    if (t === 'emergency' && emergencySuggestion > 0) {
                      setName('Emergency Fund'); setTarget(String(emergencySuggestion))
                    }
                  }}
                  options={[
                    { value: 'custom', label: 'Goal' },
                    { value: 'trip', label: 'Trip' },
                    { value: 'emergency', label: 'Emergency' },
                  ]}
                />
              </Field>
              {type === 'emergency' && emergencySuggestion > 0 && (
                <p className="text-xs -mt-2" style={{ color: 'var(--text-muted)' }}>
                  Suggested target {formatMoney(emergencySuggestion)} — about 6 months of your recent spending.
                </p>
              )}
              <Field label="Name">
                <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Japan Trip 2027" />
              </Field>
              {type === 'trip' && (
                <Field label="Destination">
                  <TextInput value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="e.g. Tokyo" />
                </Field>
              )}
              <div className="grid grid-cols-2 gap-4">
                <Field label="Target amount">
                  <TextInput inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="0" />
                </Field>
                <Field label="Target date">
                  <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </Field>
              </div>
              <Button onClick={save} disabled={!name.trim() || !Number(target)}>Create goal</Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {sorted.length === 0 && !adding ? (
        <EmptyState icon="✈️" title="No goals yet" hint="Create your first — a trip, an emergency fund, a new laptop. Watch it fill up." />
      ) : (
        <motion.div variants={listContainer} initial="hidden" animate="show" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {sorted.map((g) => {
            const s = saved(g)
            const pct = (s / g.targetAmount) * 100
            const req = requiredMonthly(g)
            const months = monthsUntil(g.targetDate)
            const meta = typeMeta[g.type]
            return (
              <motion.div key={g.id} variants={listItem}>
                <Card className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl flex items-center justify-center text-base" style={{ background: 'var(--accent-joint-soft)' }}>{meta.icon}</span>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{g.name}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {g.destination ? `${g.destination} · ` : ''}{meta.label}
                          {months !== null ? ` · ${months} mo left` : ''}
                        </p>
                      </div>
                    </div>
                    {pct >= 100 && <span className="text-lg">🎉</span>}
                  </div>

                  <div className="flex items-end justify-between mb-1.5">
                    <p className="text-lg font-semibold tabnum" style={{ color: 'var(--text)' }}>
                      {formatMoney(s)} <span className="text-xs" style={{ color: 'var(--text-muted)' }}>/ {formatMoney(g.targetAmount)}</span>
                    </p>
                    <p className="text-xs tabnum" style={{ color: 'var(--accent-joint)' }}>{Math.round(pct)}%</p>
                  </div>
                  <ProgressBar pct={pct} color="var(--accent-joint)" />

                  {req !== null && pct < 100 && (
                    <p className="text-xs mt-3" style={{ color: 'var(--text-muted)' }}>
                      Save <span style={{ color: 'var(--text)', fontWeight: 600 }}>{formatMoney(req)}/mo</span> to reach it in time.
                    </p>
                  )}

                  {contributingTo === g.id ? (
                    <div className="flex items-center gap-2 mt-3">
                      <input
                        autoFocus
                        inputMode="decimal"
                        value={contribAmt}
                        onChange={(e) => setContribAmt(e.target.value.replace(/[^0-9.]/g, ''))}
                        onKeyDown={(e) => e.key === 'Enter' && contribute(g.id)}
                        placeholder="Amount"
                        className="flex-1 px-3 py-2 rounded-xl text-sm outline-none"
                        style={{ background: 'var(--surface-2)', border: '1px solid var(--accent-joint)', color: 'var(--text)' }}
                      />
                      <button onClick={() => contribute(g.id)} className="px-3 py-2 rounded-xl text-sm font-semibold" style={{ background: 'var(--accent-joint)', color: 'var(--bg)' }}>Add</button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4 mt-3">
                      <button onClick={() => setContributingTo(g.id)} className="text-xs font-semibold" style={{ color: 'var(--accent-joint)' }}>+ Add contribution</button>
                      <button onClick={() => deleteGoal(g.id)} className="text-xs" style={{ color: 'var(--text-muted)' }}>Delete</button>
                    </div>
                  )}
                </Card>
              </motion.div>
            )
          })}
        </motion.div>
      )}
    </div>
  )
}
