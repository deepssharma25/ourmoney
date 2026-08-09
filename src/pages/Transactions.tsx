import { useState, useMemo } from 'react'
import { motion } from 'motion/react'
import { useDB, deleteTransaction } from '../lib/db'
import { openAdd } from '../lib/uiStore'
import { whoOwesWhom } from '../lib/selectors'
import { formatMoney, relativeDate } from '../lib/format'
import { listContainer, listItem } from '../lib/motion'
import { PageHeader, EmptyState, Card } from '../components/ui'
import type { EntryType } from '../lib/types'

const filters: { value: EntryType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'expense', label: 'Expenses' },
  { value: 'income', label: 'Income' },
  { value: 'transfer', label: 'Transfers' },
]

export default function Transactions() {
  const db = useDB()
  const [filter, setFilter] = useState<EntryType | 'all'>('all')

  const catById = useMemo(() => Object.fromEntries(db.categories.map((c) => [c.id, c])), [db.categories])
  const accById = useMemo(() => Object.fromEntries(db.accounts.map((a) => [a.id, a])), [db.accounts])
  const names = db.settings.names

  const list = useMemo(() => {
    const arr = filter === 'all' ? db.transactions : db.transactions.filter((t) => t.entryType === filter)
    return [...arr].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  }, [db.transactions, filter])

  const owes = whoOwesWhom(db)

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Transactions"
        subtitle="Every rupee in and out."
        action={
          <button
            onClick={openAdd}
            className="px-4 py-2 rounded-full text-sm font-semibold shrink-0"
            style={{ background: 'var(--accent-joint)', color: 'var(--bg)' }}
          >
            + Add
          </button>
        }
      />

      {owes !== 0 && (
        <Card className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Who owes whom</p>
            <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--text)' }}>
              {owes > 0 ? names.B : names.A} owes {owes > 0 ? names.A : names.B}
            </p>
          </div>
          <p className="text-lg font-semibold tabnum" style={{ color: 'var(--accent-joint)' }}>{formatMoney(Math.abs(owes))}</p>
        </Card>
      )}

      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0"
            style={{
              background: filter === f.value ? 'var(--accent-joint)' : 'var(--surface)',
              color: filter === f.value ? 'var(--bg)' : 'var(--text-muted)',
              border: '1px solid var(--border)',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <button onClick={openAdd} className="w-full text-left">
          <EmptyState title="Nothing here yet" hint="Tap to add your first one — it takes about 10 seconds." />
        </button>
      ) : (
        <motion.div variants={listContainer} initial="hidden" animate="show" className="flex flex-col gap-2.5">
          {list.map((t) => {
            const cat = t.categoryId ? catById[t.categoryId] : null
            const acc = accById[t.accountId]
            const color = cat?.color ?? 'var(--text-muted)'
            const sign = t.entryType === 'income' ? '+' : t.entryType === 'expense' ? '−' : ''
            return (
              <motion.div key={t.id} variants={listItem}>
                <Card className="flex items-center gap-3 group">
                  <span
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold shrink-0"
                    style={{ background: 'var(--surface-2)', color }}
                  >
                    {(t.note || cat?.name || '•')[0].toUpperCase()}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>
                      {t.note || cat?.name || (t.entryType === 'transfer' ? 'Safekeeping' : 'Transaction')}
                    </p>
                    <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                      {relativeDate(t.date)} · {acc?.name ?? 'Account'} · {names[t.payer]}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold tabnum" style={{ color: 'var(--text)' }}>
                      {sign}{formatMoney(t.amount)}
                    </p>
                    <button
                      onClick={() => deleteTransaction(t.id)}
                      className="text-[11px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Delete
                    </button>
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
