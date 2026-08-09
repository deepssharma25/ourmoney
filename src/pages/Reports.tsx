import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { motion } from 'motion/react'
import { useDB } from '../lib/db'
import { monthSpend, monthIncome, spendByCategory, spendByPerson, netWorth } from '../lib/selectors'
import { currentMonth, monthLabel, formatMoney } from '../lib/format'
import { listContainer, listItem, spring } from '../lib/motion'
import { PageHeader, Card, EmptyState } from '../components/ui'

export default function Reports() {
  const db = useDB()
  const month = currentMonth()

  const spent = monthSpend(db, month)
  const income = monthIncome(db, month)
  const worth = netWorth(db)
  const savingsRate = income > 0 ? Math.round(((income - spent) / income) * 100) : null

  const byCat = spendByCategory(db, month)
  const catData = db.categories
    .map((c) => ({ name: c.name, value: byCat[c.id] ?? 0, color: c.color }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value)

  const person = spendByPerson(db, month)
  const names = db.settings.names
  const personData = [
    { name: names.A, value: person.A, color: 'var(--accent-a)' },
    { name: names.B, value: person.B, color: 'var(--accent-b)' },
    { name: 'Joint', value: person.joint, color: 'var(--accent-joint)' },
  ].filter((d) => d.value > 0)

  const topCategory = catData[0]

  const tiles = [
    { label: 'Net worth', value: formatMoney(worth), color: 'var(--text)' },
    { label: 'Spent', value: formatMoney(spent), color: 'var(--text)' },
    { label: 'Income', value: formatMoney(income), color: 'var(--accent-b)' },
    { label: 'Savings rate', value: savingsRate === null ? '—' : `${savingsRate}%`, color: savingsRate !== null && savingsRate < 0 ? 'var(--accent-joint)' : 'var(--accent-b)' },
  ]

  if (db.transactions.length === 0) {
    return (
      <div className="max-w-2xl mx-auto">
        <PageHeader title="Reports" subtitle={monthLabel(month)} />
        <EmptyState icon="📊" title="No data to chart yet" hint="Log a few transactions and your trends, net worth and Money Date will appear here." />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader title="Reports" subtitle={monthLabel(month)} />

      {/* Summary tiles */}
      <motion.div variants={listContainer} initial="hidden" animate="show" className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {tiles.map((t) => (
          <motion.div key={t.label} variants={listItem}>
            <Card className="p-4">
              <p className="text-[11px] uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{t.label}</p>
              <p className="text-xl font-semibold tabnum mt-1" style={{ color: t.color }}>{t.value}</p>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Category donut */}
        <Card className="p-5">
          <p className="text-sm font-semibold mb-3" style={{ color: 'var(--text)' }}>Where it went</p>
          {catData.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No expenses this month.</p>
          ) : (
            <div className="flex items-center gap-4">
              <div className="relative" style={{ width: 132, height: 132 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={catData} dataKey="value" innerRadius={44} outerRadius={64} paddingAngle={2} stroke="none">
                      {catData.map((d) => (
                        <Cell key={d.name} fill={d.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Total</span>
                  <span className="text-sm font-semibold tabnum" style={{ color: 'var(--text)' }}>{formatMoney(spent)}</span>
                </div>
              </div>
              <div className="flex-1 flex flex-col gap-1.5">
                {catData.slice(0, 5).map((d) => (
                  <div key={d.name} className="flex items-center gap-2 text-xs">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
                    <span className="flex-1 truncate" style={{ color: 'var(--text-muted)' }}>{d.name}</span>
                    <span className="tabnum" style={{ color: 'var(--text)' }}>{formatMoney(d.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Per-person bars */}
        <Card className="p-5">
          <p className="text-sm font-semibold mb-4" style={{ color: 'var(--text)' }}>By partner</p>
          <div className="flex flex-col gap-3">
            {personData.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No expenses this month.</p>
            ) : (
              personData.map((d) => {
                const max = Math.max(...personData.map((p) => p.value))
                return (
                  <div key={d.name}>
                    <div className="flex justify-between text-xs mb-1">
                      <span style={{ color: 'var(--text-muted)' }}>{d.name}</span>
                      <span className="tabnum" style={{ color: 'var(--text)' }}>{formatMoney(d.value)}</span>
                    </div>
                    <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-2)' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(d.value / max) * 100}%` }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full"
                        style={{ background: d.color }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </Card>
      </div>

      {/* Money Date */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring, delay: 0.1 }}
        className="mt-4 p-6 rounded-[24px]"
        style={{ background: 'linear-gradient(135deg, var(--accent-joint-soft), var(--surface) 65%)', border: '1px solid var(--border-strong)', boxShadow: 'var(--shadow)' }}
      >
        <div className="flex items-center gap-2 mb-3">
          <span>💜</span>
          <p className="text-sm font-semibold" style={{ color: 'var(--accent-joint)' }}>Money Date · {monthLabel(month)}</p>
        </div>
        <ul className="flex flex-col gap-2 text-sm" style={{ color: 'var(--text)' }}>
          <li>You spent <b>{formatMoney(spent)}</b>{income > 0 && <> against <b>{formatMoney(income)}</b> income{savingsRate !== null && <> — a {savingsRate}% savings rate</>}</>}.</li>
          {topCategory && <li>Biggest area was <b>{topCategory.name}</b> at {formatMoney(topCategory.value)}.</li>}
          <li>Net worth is <b>{formatMoney(worth)}</b> across accounts, investments and debts.</li>
          <li className="pt-1" style={{ color: 'var(--text-muted)' }}>Sit down together, skim this, and pick one thing to focus on next month. No verdicts — just the picture.</li>
        </ul>
      </motion.div>
    </div>
  )
}
