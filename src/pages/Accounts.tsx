import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useDB, addAccount, deleteAccount } from '../lib/db'
import { accountBalance } from '../lib/selectors'
import { formatMoney } from '../lib/format'
import { listContainer, listItem } from '../lib/motion'
import { PageHeader, Field, TextInput, Segmented, Button, EmptyState, Card } from '../components/ui'
import type { AccountType, Ownership, Person } from '../lib/types'

const typeLabels: Record<AccountType, string> = {
  bank: 'Bank', credit: 'Credit card', cash: 'Cash', wallet: 'Wallet',
}

export default function Accounts() {
  const db = useDB()
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [type, setType] = useState<AccountType>('bank')
  const [ownership, setOwnership] = useState<Ownership>('joint')
  const [owner, setOwner] = useState<Person>('A')
  const [opening, setOpening] = useState('')

  function save() {
    if (!name.trim()) return
    addAccount({
      name: name.trim(),
      type,
      ownership,
      owner: ownership === 'joint' ? null : owner,
      openingBalance: Number(opening) || 0,
    })
    setName(''); setOpening(''); setAdding(false)
  }

  const names = db.settings.names

  return (
    <div className="max-w-lg mx-auto">
      <PageHeader
        title="Accounts"
        subtitle="Bank, card, cash and wallet — tag each as individual or joint."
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
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-5"
          >
            <Card className="flex flex-col gap-4 p-5">
              <Field label="Name">
                <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. HDFC Savings" />
              </Field>
              <Field label="Type">
                <Segmented<AccountType>
                  value={type}
                  onChange={setType}
                  options={(Object.keys(typeLabels) as AccountType[]).map((t) => ({ value: t, label: typeLabels[t] }))}
                />
              </Field>
              <Field label="Ownership">
                <Segmented<Ownership>
                  value={ownership}
                  onChange={setOwnership}
                  options={[
                    { value: 'individual', label: 'Individual' },
                    { value: 'joint', label: 'Joint' },
                  ]}
                />
              </Field>
              {ownership === 'individual' && (
                <Field label="Owner">
                  <Segmented<Person>
                    value={owner}
                    onChange={setOwner}
                    options={[
                      { value: 'A', label: names.A, color: 'var(--accent-a)' },
                      { value: 'B', label: names.B, color: 'var(--accent-b)' },
                    ]}
                  />
                </Field>
              )}
              <Field label="Opening balance">
                <TextInput
                  inputMode="decimal"
                  value={opening}
                  onChange={(e) => setOpening(e.target.value.replace(/[^0-9.]/g, ''))}
                  placeholder="0"
                />
              </Field>
              <Button onClick={save} disabled={!name.trim()}>Save account</Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {db.accounts.length === 0 && !adding ? (
        <EmptyState icon="🏦" title="No accounts yet" hint="Add your first account to start tracking." />
      ) : (
        <motion.div variants={listContainer} initial="hidden" animate="show" className="flex flex-col gap-2.5">
          {db.accounts.map((a) => {
            const bal = accountBalance(db, a.id)
            return (
              <motion.div key={a.id} variants={listItem}>
                <Card className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{a.name}</p>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                        style={{
                          background: a.ownership === 'joint' ? 'var(--accent-joint-soft)' : a.owner === 'A' ? 'var(--accent-a-soft)' : 'var(--accent-b-soft)',
                          color: a.ownership === 'joint' ? 'var(--accent-joint)' : a.owner === 'A' ? 'var(--accent-a)' : 'var(--accent-b)',
                        }}
                      >
                        {a.ownership === 'joint' ? 'Joint' : names[a.owner ?? 'A']}
                      </span>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{typeLabels[a.type]}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabnum" style={{ color: 'var(--text)' }}>{formatMoney(bal)}</p>
                    <button
                      onClick={() => deleteAccount(a.id)}
                      className="text-[11px] mt-0.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Remove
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
