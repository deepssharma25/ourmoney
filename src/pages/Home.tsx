import { motion } from 'motion/react'
import AnimatedNumber from '../components/AnimatedNumber'
import Sparkline from '../components/Sparkline'
import { listContainer, listItem, spring } from '../lib/motion'

// Placeholder data — real values arrive once transactions flow in (Phase 1).
const trend = [42, 48, 45, 53, 50, 61, 58, 67, 72, 69, 78, 84]
const splits = [
  { label: 'Deepika', value: 18400, color: 'var(--accent-a)' },
  { label: 'Partner', value: 31200, color: 'var(--accent-b)' },
  { label: 'Joint', value: 24600, color: 'var(--accent-joint)' },
]
const recent = [
  { who: 'joint', merchant: 'DMart', category: 'Groceries', amount: 2450, color: 'var(--accent-joint)' },
  { who: 'B', merchant: 'Swiggy', category: 'Dining', amount: 640, color: 'var(--accent-b)' },
  { who: 'A', merchant: 'Metro card', category: 'Transport', amount: 300, color: 'var(--accent-a)' },
]

export default function Home() {
  return (
    <div className="px-5 pt-14 pb-32 max-w-md mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Good evening 👋
        </p>
        <h1 className="text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
          Your household
        </h1>
      </motion.div>

      {/* Hero balance card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...spring, delay: 0.06 }}
        className="mt-5 p-6 rounded-[26px] relative overflow-hidden"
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
            <div className="text-[34px] leading-none font-semibold tabnum" style={{ color: 'var(--text)' }}>
              <AnimatedNumber value={74200} prefix="₹" />
            </div>
          </div>
          <Sparkline data={trend} />
        </div>
        <div className="mt-4 flex items-center gap-2 relative">
          <span
            className="text-xs px-2.5 py-1 rounded-full font-medium"
            style={{ background: 'var(--accent-b-soft)', color: 'var(--accent-b)' }}
          >
            On track
          </span>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            ₹18,800 under budget so far
          </span>
        </div>
      </motion.div>

      {/* Partner split */}
      <motion.div
        variants={listContainer}
        initial="hidden"
        animate="show"
        className="mt-4 grid grid-cols-3 gap-3"
      >
        {splits.map((s) => (
          <motion.div
            key={s.label}
            variants={listItem}
            className="p-3.5 rounded-[18px]"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}
          >
            <span className="block w-2.5 h-2.5 rounded-full mb-2" style={{ background: s.color }} />
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {s.label}
            </p>
            <p className="text-sm font-semibold tabnum" style={{ color: 'var(--text)' }}>
              ₹{s.value.toLocaleString('en-IN')}
            </p>
          </motion.div>
        ))}
      </motion.div>

      {/* Weekly AI summary — special treatment */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring, delay: 0.24 }}
        className="mt-4 p-5 rounded-[22px] relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, var(--accent-joint-soft), var(--surface) 60%)',
          border: '1px solid var(--border-strong)',
          boxShadow: 'var(--shadow)',
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="text-base">✦</span>
          <p className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--accent-joint)' }}>
            This week, in a glance
          </p>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
          Your first AI-drafted weekly recap lands here every Sunday night — a warm,
          plain-English read on where the money went, no spreadsheet required.
        </p>
      </motion.div>

      {/* Recent transactions */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold" style={{ color: 'var(--text)' }}>
            Recent
          </h2>
          <button className="text-xs" style={{ color: 'var(--accent-joint)' }}>
            See all
          </button>
        </div>
        <motion.div variants={listContainer} initial="hidden" animate="show" className="flex flex-col gap-2.5">
          {recent.map((t, i) => (
            <motion.div
              key={i}
              variants={listItem}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-3 p-3.5 rounded-[18px]"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}
            >
              <span
                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold shrink-0"
                style={{ background: 'var(--surface-2)', color: t.color }}
              >
                {t.merchant[0]}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>
                  {t.merchant}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {t.category}
                </p>
              </div>
              <p className="text-sm font-semibold tabnum" style={{ color: 'var(--text)' }}>
                ₹{t.amount.toLocaleString('en-IN')}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}
