import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import AnimatedNumber from '../components/AnimatedNumber'
import Sparkline from '../components/Sparkline'
import { EmptyState } from '../components/ui'
import { useDB } from '../lib/db'
import { openAdd } from '../lib/uiStore'
import { monthSpend, spendByPerson, whoOwesWhom } from '../lib/selectors'
import { currentMonth, formatMoney, relativeDate } from '../lib/format'
import { listContainer, listItem, spring } from '../lib/motion'

export default function Home() {
  const db = useDB()
  const month = currentMonth()
  const names = db.settings.names

  const spent = monthSpend(db, month)
  const split = spendByPerson(db, month)
  const owes = whoOwesWhom(db)

  const catById = Object.fromEntries(db.categories.map((c) => [c.id, c]))
  const recent = [...db.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6)

  // Cumulative daily spend trend for the sparkline.
  const trend = (() => {
    const days: Record<string, number> = {}
    db.transactions
      .filter((t) => t.entryType === 'expense' && t.date.startsWith(month))
      .forEach((t) => { days[t.date] = (days[t.date] ?? 0) + t.amount })
    const sorted = Object.keys(days).sort()
    const pts: number[] = []
    for (const d of sorted) pts.push((pts[pts.length - 1] ?? 0) + days[d])
    return pts.length >= 2 ? pts : [0, ...pts]
  })()

  const splitCards = [
    { label: names.A, value: split.A, color: 'var(--accent-a)' },
    { label: names.B, value: split.B, color: 'var(--accent-b)' },
    { label: 'Joint', value: split.joint, color: 'var(--accent-joint)' },
  ]

  const empty = db.transactions.length === 0

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Good to see you 👋</p>
        <h1 className="text-2xl lg:text-3xl" style={{ fontFamily: 'var(--font-display)' }}>Your household</h1>
      </motion.div>

      {/* Hero balance card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...spring, delay: 0.06 }}
        className="mt-5 p-6 lg:p-8 rounded-[26px] relative overflow-hidden"
        style={{ background: 'var(--surface)', boxShadow: 'var(--glow-joint)', border: '1px solid var(--border)' }}
      >
        <div
          aria-hidden
          className="absolute -right-10 -top-10 w-40 h-40 rounded-full"
          style={{ background: 'radial-gradient(circle, var(--accent-joint-soft), transparent 70%)', opacity: 0.7 }}
        />
        <div className="flex justify-between items-start relative">
          <div>
            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
              Spent this month
            </p>
            <div className="text-[34px] lg:text-[44px] leading-none font-semibold tabnum" style={{ color: 'var(--text)' }}>
              <AnimatedNumber value={spent} prefix="₹" />
            </div>
          </div>
          {trend.length >= 2 && <Sparkline data={trend} />}
        </div>
        {owes !== 0 && (
          <div className="mt-4 flex items-center gap-2 relative">
            <span
              className="text-xs px-2.5 py-1 rounded-full font-medium"
              style={{ background: 'var(--accent-joint-soft)', color: 'var(--accent-joint)' }}
            >
              {owes > 0 ? names.B : names.A} owes {owes > 0 ? names.A : names.B} {formatMoney(Math.abs(owes))}
            </span>
          </div>
        )}
      </motion.div>

      {/* Split + weekly summary */}
      <div className="mt-4 flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:gap-5 lg:items-start">
        <motion.div variants={listContainer} initial="hidden" animate="show" className="grid grid-cols-3 gap-3">
          {splitCards.map((s) => (
            <motion.div
              key={s.label}
              variants={listItem}
              className="p-3.5 rounded-[18px]"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}
            >
              <span className="block w-2.5 h-2.5 rounded-full mb-2" style={{ background: s.color }} />
              <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
              <p className="text-sm font-semibold tabnum" style={{ color: 'var(--text)' }}>{formatMoney(s.value)}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring, delay: 0.2 }}
          className="p-5 rounded-[22px] relative overflow-hidden h-full"
          style={{ background: 'linear-gradient(135deg, var(--accent-joint-soft), var(--surface) 60%)', border: '1px solid var(--border-strong)', boxShadow: 'var(--shadow)' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-base">✦</span>
            <p className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--accent-joint)' }}>This week, in a glance</p>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
            Your AI-drafted weekly recap lands here every Sunday night — a warm, plain-English
            read on where the money went. (Arrives once the backend is connected.)
          </p>
        </motion.div>
      </div>

      {/* Recent */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base lg:text-lg font-semibold" style={{ color: 'var(--text)' }}>Recent</h2>
          <Link to="/transactions" className="text-xs" style={{ color: 'var(--accent-joint)' }}>See all</Link>
        </div>

        {empty ? (
          <button onClick={openAdd} className="w-full text-left">
            <EmptyState title="Nothing logged yet" hint="Tap to add your first transaction — it takes about 10 seconds." />
          </button>
        ) : (
          <motion.div variants={listContainer} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {recent.map((t) => {
              const cat = t.categoryId ? catById[t.categoryId] : null
              const color = cat?.color ?? 'var(--text-muted)'
              const sign = t.entryType === 'income' ? '+' : t.entryType === 'expense' ? '−' : ''
              return (
                <motion.div
                  key={t.id}
                  variants={listItem}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-3 p-3.5 rounded-[18px]"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}
                >
                  <span className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold shrink-0" style={{ background: 'var(--surface-2)', color }}>
                    {(t.note || cat?.name || '•')[0].toUpperCase()}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{t.note || cat?.name || 'Transaction'}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{cat?.name ?? relativeDate(t.date)}</p>
                  </div>
                  <p className="text-sm font-semibold tabnum" style={{ color: 'var(--text)' }}>{sign}{formatMoney(t.amount)}</p>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </div>
    </div>
  )
}
