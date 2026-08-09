import { useState } from 'react'
import { motion } from 'motion/react'
import { useDB, setBudget, removeBudget } from '../lib/db'
import { spendByCategory } from '../lib/selectors'
import { currentMonth, monthLabel, formatMoney } from '../lib/format'
import { listContainer, listItem } from '../lib/motion'
import { PageHeader, Card, ProgressBar, EmptyState } from '../components/ui'

type Status = { label: string; color: string; soft: string }

function statusFor(pct: number): Status {
  if (pct > 100) return { label: `Over · ${Math.round(pct)}%`, color: 'var(--accent-joint)', soft: 'var(--accent-joint-soft)' }
  if (pct >= 80) return { label: 'Heads up', color: 'var(--attention)', soft: 'var(--attention-soft)' }
  return { label: 'On track', color: 'var(--accent-b)', soft: 'var(--accent-b-soft)' }
}

export default function Budgets() {
  const db = useDB()
  const month = currentMonth()
  const spend = spendByCategory(db, month)
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  const budgetFor = (catId: string) => db.budgets.find((b) => b.categoryId === catId && b.month === month)
  const budgeted = db.budgets.filter((b) => b.month === month)
  const totalBudget = budgeted.reduce((s, b) => s + b.amount, 0)
  const totalSpent = Object.values(spend).reduce((s, v) => s + v, 0)

  function startEdit(catId: string) {
    setEditing(catId)
    setDraft(String(budgetFor(catId)?.amount ?? ''))
  }
  function commit(catId: string) {
    const amt = Number(draft)
    if (amt > 0) setBudget(catId, month, amt, false)
    else {
      const b = budgetFor(catId)
      if (b) removeBudget(b.id)
    }
    setEditing(null)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="Budgets" subtitle={monthLabel(month)} />

      {totalBudget > 0 && (
        <Card className="mb-5 p-5">
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Spent of budget</p>
              <p className="text-2xl font-semibold tabnum mt-1" style={{ color: 'var(--text)' }}>
                {formatMoney(totalSpent)} <span className="text-base" style={{ color: 'var(--text-muted)' }}>/ {formatMoney(totalBudget)}</span>
              </p>
            </div>
            <p className="text-sm tabnum" style={{ color: totalSpent > totalBudget ? 'var(--accent-joint)' : 'var(--accent-b)' }}>
              {formatMoney(Math.abs(totalBudget - totalSpent))} {totalSpent > totalBudget ? 'over' : 'left'}
            </p>
          </div>
          <ProgressBar pct={(totalSpent / totalBudget) * 100} color={statusFor((totalSpent / totalBudget) * 100).color} />
        </Card>
      )}

      <p className="text-xs uppercase tracking-wide mb-3 px-1" style={{ color: 'var(--text-muted)' }}>
        Categories — tap to set a budget
      </p>

      <motion.div variants={listContainer} initial="hidden" animate="show" className="flex flex-col gap-2.5">
        {db.categories.filter((c) => c.id !== 'cat-income').map((c) => {
          const b = budgetFor(c.id)
          const spent = spend[c.id] ?? 0
          const pct = b ? (spent / b.amount) * 100 : 0
          const st = statusFor(pct)
          return (
            <motion.div key={c.id} variants={listItem}>
              <Card>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full" style={{ background: c.color }} />
                    <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>{c.name}</span>
                  </div>
                  {editing === c.id ? (
                    <div className="flex items-center gap-1">
                      <span className="text-sm" style={{ color: 'var(--text-muted)' }}>₹</span>
                      <input
                        autoFocus
                        inputMode="decimal"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value.replace(/[^0-9.]/g, ''))}
                        onBlur={() => commit(c.id)}
                        onKeyDown={(e) => e.key === 'Enter' && commit(c.id)}
                        className="w-24 px-2 py-1 rounded-lg text-sm text-right outline-none tabnum"
                        style={{ background: 'var(--surface-2)', border: '1px solid var(--accent-joint)', color: 'var(--text)' }}
                      />
                    </div>
                  ) : b ? (
                    <button onClick={() => startEdit(c.id)} className="text-sm tabnum" style={{ color: 'var(--text)' }}>
                      {formatMoney(spent)} <span style={{ color: 'var(--text-muted)' }}>/ {formatMoney(b.amount)}</span>
                    </button>
                  ) : (
                    <button onClick={() => startEdit(c.id)} className="text-xs font-medium" style={{ color: 'var(--accent-joint)' }}>
                      Set budget
                    </button>
                  )}
                </div>
                {b && (
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <ProgressBar pct={pct} color={st.color} />
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold shrink-0" style={{ background: st.soft, color: st.color }}>
                      {st.label}
                    </span>
                  </div>
                )}
              </Card>
            </motion.div>
          )
        })}
      </motion.div>

      {db.transactions.length === 0 && totalBudget === 0 && (
        <div className="mt-5">
          <EmptyState title="Set your first budget" hint="Tap any category above to give it a monthly limit — we’ll track it calmly, never with alarms." />
        </div>
      )}
    </div>
  )
}
