import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { useDB, addTransaction } from '../lib/db'
import { useAddOpen, closeAdd } from '../lib/uiStore'
import { suggestCategory } from '../lib/categories'
import { today } from '../lib/format'
import { Field, TextInput, Segmented } from './ui'
import { CloseIcon } from './navIcons'
import type { Person, Beneficiary, EntryType } from '../lib/types'

export default function AddSheet() {
  const open = useAddOpen()
  return (
    <AnimatePresence>
      {open && <Sheet key="add-sheet" />}
    </AnimatePresence>
  )
}

function Sheet() {
  const db = useDB()
  const navigate = useNavigate()

  const [amount, setAmount] = useState('')
  const [accountId, setAccountId] = useState(db.accounts[0]?.id ?? '')
  const [categoryId, setCategoryId] = useState('')
  const [payer, setPayer] = useState<Person>('A')
  const [benefits, setBenefits] = useState<Beneficiary>('joint')
  const [entryType, setEntryType] = useState<EntryType>('expense')
  const [note, setNote] = useState('')
  const [date, setDate] = useState(today())
  const [touchedCat, setTouchedCat] = useState(false)

  const suggested = suggestCategory(note, db.categories)
  const effectiveCat = touchedCat ? categoryId : (categoryId || suggested || '')
  const names = db.settings.names
  const noAccounts = db.accounts.length === 0
  const canSave = Number(amount) > 0 && accountId

  function save() {
    if (!canSave) return
    addTransaction({
      accountId,
      categoryId: entryType === 'transfer' ? null : effectiveCat || null,
      amount: Number(amount),
      date, payer, benefits, entryType, note: note.trim(),
    })
    closeAdd()
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeAdd}
        className="fixed inset-0 z-50"
        style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }}
      />

      {/* Panel: bottom sheet on mobile, centered card on desktop */}
      <motion.div
        initial={{ y: '100%', opacity: 0.6 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: '100%', opacity: 0.4 }}
        transition={{ type: 'spring', stiffness: 380, damping: 38 }}
        className="fixed z-50 inset-x-0 bottom-0 lg:inset-0 lg:m-auto lg:h-fit lg:max-w-lg lg:bottom-auto flex flex-col rounded-t-[26px] lg:rounded-[26px] overflow-hidden"
        style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)', maxHeight: '92vh' }}
      >
        {/* Sticky header with Save */}
        <div
          className="flex items-center justify-between px-4 py-3 shrink-0"
          style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-2)' }}
        >
          <button onClick={closeAdd} className="w-9 h-9 flex items-center justify-center rounded-full" style={{ color: 'var(--text-muted)' }}>
            <CloseIcon />
          </button>
          <span className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Add transaction</span>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={save}
            disabled={!canSave}
            className="px-4 py-2 rounded-full text-sm font-semibold disabled:opacity-40"
            style={{ background: 'var(--accent-joint)', color: 'var(--bg)' }}
          >
            Save
          </motion.button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-5 py-5 flex flex-col gap-5">
          {noAccounts ? (
            <div className="text-center py-6">
              <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center text-2xl" style={{ background: 'var(--accent-joint-soft)' }}>🏦</div>
              <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>Add an account first</p>
              <p className="text-xs mt-1 mb-4" style={{ color: 'var(--text-muted)' }}>You need somewhere to log this against.</p>
              <button
                onClick={() => { closeAdd(); navigate('/accounts') }}
                className="px-5 py-2.5 rounded-full text-sm font-semibold"
                style={{ background: 'var(--accent-joint)', color: 'var(--bg)' }}
              >
                Go to Accounts
              </button>
            </div>
          ) : (
            <>
              {/* Amount */}
              <div className="rounded-[20px] p-5 text-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Amount</span>
                <div className="flex items-center justify-center gap-1 mt-1">
                  <span className="text-3xl font-semibold" style={{ color: 'var(--text-muted)' }}>₹</span>
                  <input
                    autoFocus inputMode="decimal" value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                    placeholder="0"
                    className="bg-transparent outline-none text-5xl font-semibold text-center w-full max-w-[200px] tabnum"
                    style={{ color: 'var(--text)' }}
                  />
                </div>
              </div>

              <Field label="Type">
                <Segmented<EntryType>
                  value={entryType} onChange={setEntryType}
                  options={[
                    { value: 'expense', label: 'Expense' },
                    { value: 'income', label: 'Income' },
                    { value: 'transfer', label: 'Safekeeping' },
                  ]}
                />
              </Field>
              {entryType === 'transfer' && (
                <p className="text-xs -mt-2 px-1" style={{ color: 'var(--text-muted)' }}>
                  Safekeeping handoffs don’t count as spending or affect budgets.
                </p>
              )}

              <Field label="Account">
                <select
                  value={accountId} onChange={(e) => setAccountId(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-[14px] text-sm outline-none"
                  style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)' }}
                >
                  {db.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </Field>

              <Field label="Note">
                <TextInput value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. DMart groceries" />
              </Field>

              {entryType !== 'transfer' && (
                <Field label="Category">
                  <div className="flex flex-wrap gap-2">
                    {db.categories.map((c) => {
                      const active = effectiveCat === c.id
                      const isSuggestion = !touchedCat && suggested === c.id && !categoryId
                      return (
                        <button
                          key={c.id} type="button"
                          onClick={() => { setTouchedCat(true); setCategoryId(c.id) }}
                          className="px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5"
                          style={{ background: active ? c.color : 'var(--surface-2)', color: active ? 'var(--bg)' : 'var(--text-muted)', border: `1px solid ${active ? c.color : 'var(--border)'}` }}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ background: active ? 'var(--bg)' : c.color }} />
                          {c.name}
                          {isSuggestion && <span style={{ color: active ? 'var(--bg)' : 'var(--accent-joint)' }}>·auto</span>}
                        </button>
                      )
                    })}
                  </div>
                </Field>
              )}

              <div className="grid grid-cols-2 gap-4">
                <Field label="Paid by">
                  <Segmented<Person>
                    value={payer} onChange={setPayer}
                    options={[
                      { value: 'A', label: names.A, color: 'var(--accent-a)' },
                      { value: 'B', label: names.B, color: 'var(--accent-b)' },
                    ]}
                  />
                </Field>
                {entryType === 'expense' && (
                  <Field label="For whom">
                    <Segmented<Beneficiary>
                      value={benefits} onChange={setBenefits}
                      options={[
                        { value: 'self', label: 'Self' },
                        { value: 'partner', label: 'Partner' },
                        { value: 'joint', label: 'Joint' },
                      ]}
                    />
                  </Field>
                )}
              </div>

              <Field label="Date">
                <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </Field>
            </>
          )}
        </div>
      </motion.div>
    </>
  )
}
