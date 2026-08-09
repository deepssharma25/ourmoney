import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useDB, addInvestment, deleteInvestment, addDebt, deleteDebt } from '../lib/db'
import { formatMoney } from '../lib/format'
import { listContainer, listItem } from '../lib/motion'
import { PageHeader, Card, Field, TextInput, Segmented, Button, EmptyState } from '../components/ui'
import type { Investment } from '../lib/types'

const invTypes: { value: Investment['type']; label: string }[] = [
  { value: 'sip', label: 'SIP' }, { value: 'stock', label: 'Stock' }, { value: 'fd', label: 'FD' },
  { value: 'pf', label: 'PF' }, { value: 'gold', label: 'Gold' }, { value: 'real_estate', label: 'Property' },
]

export default function InvestmentsDebts() {
  const db = useDB()
  const [tab, setTab] = useState<'investments' | 'debts'>('investments')
  const [adding, setAdding] = useState(false)

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Investments & Debts"
        subtitle="What you own, what you owe."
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

      <div className="mb-5">
        <Segmented<'investments' | 'debts'>
          value={tab}
          onChange={(t) => { setTab(t); setAdding(false) }}
          options={[{ value: 'investments', label: 'Investments' }, { value: 'debts', label: 'Debts' }]}
        />
      </div>

      <AnimatePresence mode="wait">
        {tab === 'investments' ? (
          <motion.div key="inv" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <InvestmentsView db={db} adding={adding} onDone={() => setAdding(false)} />
          </motion.div>
        ) : (
          <motion.div key="debt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <DebtsView db={db} adding={adding} onDone={() => setAdding(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function InvestmentsView({ db, adding, onDone }: { db: ReturnType<typeof useDB>; adding: boolean; onDone: () => void }) {
  const [name, setName] = useState('')
  const [type, setType] = useState<Investment['type']>('sip')
  const [invested, setInvested] = useState('')
  const [current, setCurrent] = useState('')

  const totalInv = db.investments.reduce((s, i) => s + i.invested, 0)
  const totalCur = db.investments.reduce((s, i) => s + i.current, 0)
  const gain = totalCur - totalInv

  function save() {
    if (!name.trim() || !Number(invested)) return
    addInvestment({ name: name.trim(), type, owner: null, invested: Number(invested), current: Number(current) || Number(invested) })
    setName(''); setInvested(''); setCurrent(''); onDone()
  }

  return (
    <>
      <AnimatePresence>
        {adding && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-5">
            <Card className="flex flex-col gap-4 p-5">
              <Field label="Name"><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Nifty 50 Index Fund" /></Field>
              <Field label="Type">
                <div className="flex flex-wrap gap-1.5">
                  {invTypes.map((t) => (
                    <button key={t.value} type="button" onClick={() => setType(t.value)} className="px-3 py-1.5 rounded-full text-xs font-medium"
                      style={{ background: type === t.value ? 'var(--accent-joint)' : 'var(--surface-2)', color: type === t.value ? 'var(--bg)' : 'var(--text-muted)' }}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Invested"><TextInput inputMode="decimal" value={invested} onChange={(e) => setInvested(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="0" /></Field>
                <Field label="Current value"><TextInput inputMode="decimal" value={current} onChange={(e) => setCurrent(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="0" /></Field>
              </div>
              <Button onClick={save} disabled={!name.trim() || !Number(invested)}>Save holding</Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {db.investments.length > 0 && (
        <Card className="mb-4 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Current value</p>
            <p className="text-2xl font-semibold tabnum mt-1" style={{ color: 'var(--text)' }}>{formatMoney(totalCur)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Return</p>
            <p className="text-sm font-semibold tabnum" style={{ color: gain >= 0 ? 'var(--accent-b)' : 'var(--accent-joint)' }}>
              {gain >= 0 ? '+' : '−'}{formatMoney(Math.abs(gain))} ({totalInv > 0 ? Math.round((gain / totalInv) * 100) : 0}%)
            </p>
          </div>
        </Card>
      )}

      {db.investments.length === 0 && !adding ? (
        <EmptyState icon="📈" title="No holdings yet" hint="Add SIPs, stocks, FDs, gold or property to track your net worth." />
      ) : (
        <motion.div variants={listContainer} initial="hidden" animate="show" className="flex flex-col gap-2.5">
          {db.investments.map((i) => {
            const g = i.current - i.invested
            return (
              <motion.div key={i.id} variants={listItem}>
                <Card className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{i.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{invTypes.find((t) => t.value === i.type)?.label} · invested {formatMoney(i.invested)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabnum" style={{ color: 'var(--text)' }}>{formatMoney(i.current)}</p>
                    <p className="text-[11px] tabnum" style={{ color: g >= 0 ? 'var(--accent-b)' : 'var(--accent-joint)' }}>{g >= 0 ? '+' : '−'}{formatMoney(Math.abs(g))}</p>
                    <button onClick={() => deleteInvestment(i.id)} className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Remove</button>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>
      )}
    </>
  )
}

function DebtsView({ db, adding, onDone }: { db: ReturnType<typeof useDB>; adding: boolean; onDone: () => void }) {
  const [name, setName] = useState('')
  const [principal, setPrincipal] = useState('')
  const [rate, setRate] = useState('')
  const [emi, setEmi] = useState('')
  const [remaining, setRemaining] = useState('')

  const totalRemaining = db.debts.reduce((s, d) => s + d.remaining, 0)

  function save() {
    if (!name.trim() || !Number(remaining)) return
    const rem = Number(remaining)
    const e = Number(emi) || 0
    addDebt({ name: name.trim(), principal: Number(principal) || rem, rate: Number(rate) || 0, emi: e, tenureMonths: e > 0 ? Math.ceil(rem / e) : 0, remaining: rem })
    setName(''); setPrincipal(''); setRate(''); setEmi(''); setRemaining(''); onDone()
  }

  return (
    <>
      <AnimatePresence>
        {adding && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-5">
            <Card className="flex flex-col gap-4 p-5">
              <Field label="Name"><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Car loan" /></Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Remaining"><TextInput inputMode="decimal" value={remaining} onChange={(e) => setRemaining(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="0" /></Field>
                <Field label="Monthly EMI"><TextInput inputMode="decimal" value={emi} onChange={(e) => setEmi(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="0" /></Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Interest rate %"><TextInput inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="0" /></Field>
                <Field label="Original principal"><TextInput inputMode="decimal" value={principal} onChange={(e) => setPrincipal(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="optional" /></Field>
              </div>
              <Button onClick={save} disabled={!name.trim() || !Number(remaining)}>Save debt</Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {db.debts.length > 0 && (
        <Card className="mb-4 p-5">
          <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Total owed</p>
          <p className="text-2xl font-semibold tabnum mt-1" style={{ color: 'var(--text)' }}>{formatMoney(totalRemaining)}</p>
        </Card>
      )}

      {db.debts.length === 0 && !adding ? (
        <EmptyState icon="🏦" title="No debts tracked" hint="Add loans or card balances to see payoff timelines." />
      ) : (
        <motion.div variants={listContainer} initial="hidden" animate="show" className="flex flex-col gap-2.5">
          {db.debts.map((d) => {
            const months = d.emi > 0 ? Math.ceil(d.remaining / d.emi) : null
            return (
              <motion.div key={d.id} variants={listItem}>
                <Card className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{d.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {d.rate > 0 ? `${d.rate}% · ` : ''}{d.emi > 0 ? `${formatMoney(d.emi)}/mo` : 'No EMI set'}
                      {months !== null ? ` · ~${months} mo left` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabnum" style={{ color: 'var(--text)' }}>{formatMoney(d.remaining)}</p>
                    <button onClick={() => deleteDebt(d.id)} className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Remove</button>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>
      )}
    </>
  )
}
