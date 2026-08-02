import { motion } from 'motion/react'
import { listContainer, listItem, spring } from '../lib/motion'

const items = [
  { label: 'All transactions', hint: 'Full ledger & filters' },
  { label: 'Review queue', hint: 'Confirm auto-captured entries' },
  { label: 'Reports & Money Date', hint: 'Trends, net worth, weekly recaps' },
  { label: 'Investments & Debts', hint: 'Holdings and payoff plans' },
  { label: 'Bills & Subscriptions', hint: 'Renewals and reminders' },
  { label: 'Settings', hint: 'Accounts, PIN, categories, AI' },
]

export default function More() {
  return (
    <div className="px-5 pt-14 pb-32 max-w-md mx-auto">
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
        className="text-2xl mb-6"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        More
      </motion.h1>

      <motion.div variants={listContainer} initial="hidden" animate="show" className="flex flex-col gap-2.5">
        {items.map((item) => (
          <motion.button
            key={item.label}
            variants={listItem}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-between text-left px-4 py-4 rounded-[18px]"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}
          >
            <span>
              <span className="block text-sm font-medium" style={{ color: 'var(--text)' }}>
                {item.label}
              </span>
              <span className="block text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {item.hint}
              </span>
            </span>
            <span style={{ color: 'var(--text-muted)' }}>›</span>
          </motion.button>
        ))}
      </motion.div>
    </div>
  )
}
