import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useDB, addSubscription, deleteSubscription } from '../lib/db'
import { formatMoney, today } from '../lib/format'
import { listContainer, listItem } from '../lib/motion'
import { PageHeader, Card, Field, TextInput, Segmented, Button, EmptyState } from '../components/ui'
import type { Subscription } from '../lib/types'

const perMonth = (s: Subscription) =>
  s.frequency === 'monthly' ? s.amount : s.frequency === 'quarterly' ? s.amount / 3 : s.amount / 12

function daysUntil(date: string) {
  return Math.round((new Date(date + 'T00:00:00').getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000)
}

export default function Subscriptions() {
  const db = useDB()
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [frequency, setFrequency] = useState<Subscription['frequency']>('monthly')
  const [nextDue, setNextDue] = useState(today())

  const monthlyTotal = db.subscriptions.reduce((s, x) => s + perMonth(x), 0)

  function save() {
    if (!name.trim() || !Number(amount)) return
    addSubscription({ name: name.trim(), amount: Number(amount), frequency, nextDue })
    setName(''); setAmount(''); setAdding(false)
  }

  const sorted = [...db.subscriptions].sort((a, b) => a.nextDue.localeCompare(b.nextDue))

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Bills & Subscriptions"
        subtitle="Recurring costs and what's due next."
        action={
          <button
            onClick={() => setAdding((v) => !v)}
            className="px-4 py-2 rounded-full text-sm font-semibold shrink-0"
            style={{ background: adding ? 'var(--surface-2)' : 'var(--accent-joint)', color: adding ? 'var(--text)' : 'var(--bg)' }}
          >
            {adding ? 'Close' : '+ Add'}
          </button>
        }
      />

      <AnimatePresence>
        {adding && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-5">
            <Card className="flex flex-col gap-4 p-5">
              <Field label="Name"><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Netflix" /></Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Amount"><TextInput inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="0" /></Field>
                <Field label="Next due"><TextInput type="date" value={nextDue} onChange={(e) => setNextDue(e.target.value)} /></Field>
              </div>
              <Field label="Frequency">
                <Segmented<Subscription['frequency']>
                  value={frequency}
                  onChange={setFrequency}
                  options={[{ value: 'monthly', label: 'Monthly' }, { value: 'quarterly', label: 'Quarterly' }, { value: 'yearly', label: 'Yearly' }]}
                />
              </Field>
              <Button onClick={save} disabled={!name.trim() || !Number(amount)}>Save subscription</Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {db.subscriptions.length > 0 && (
        <Card className="mb-4 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Roughly per month</p>
            <p className="text-2xl font-semibold tabnum mt-1" style={{ color: 'var(--text)' }}>{formatMoney(monthlyTotal)}</p>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{db.subscriptions.length} active</p>
        </Card>
      )}

      {db.subscriptions.length === 0 && !adding ? (
        <EmptyState icon="🔁" title="No subscriptions yet" hint="Add recurring bills to see renewals and monthly cost at a glance." />
      ) : (
        <motion.div variants={listContainer} initial="hidden" animate="show" className="flex flex-col gap-2.5">
          {sorted.map((s) => {
            const days = daysUntil(s.nextDue)
            const dueSoon = days >= 0 && days <= 5
            return (
              <motion.div key={s.id} variants={listItem}>
                <Card className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{s.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: dueSoon ? 'var(--attention)' : 'var(--text-muted)' }}>
                      {s.frequency} · {days < 0 ? 'overdue' : days === 0 ? 'due today' : `due in ${days} days`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabnum" style={{ color: 'var(--text)' }}>{formatMoney(s.amount)}</p>
                    <button onClick={() => deleteSubscription(s.id)} className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Remove</button>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>
      )}
    </div>
  )
}
