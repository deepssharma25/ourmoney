import type { DB, Transaction } from './types'

export function inMonth(t: Transaction, month: string) {
  return t.date.startsWith(month)
}

// Expenses only (transfers and income excluded from "spent").
export function monthSpend(db: DB, month: string): number {
  return db.transactions
    .filter((t) => t.entryType === 'expense' && inMonth(t, month))
    .reduce((s, t) => s + t.amount, 0)
}

export function monthIncome(db: DB, month: string): number {
  return db.transactions
    .filter((t) => t.entryType === 'income' && inMonth(t, month))
    .reduce((s, t) => s + t.amount, 0)
}

export function spendByCategory(db: DB, month: string): Record<string, number> {
  const out: Record<string, number> = {}
  for (const t of db.transactions) {
    if (t.entryType !== 'expense' || !inMonth(t, month) || !t.categoryId) continue
    out[t.categoryId] = (out[t.categoryId] ?? 0) + t.amount
  }
  return out
}

// Spend attributed per person: joint expenses split 50/50, otherwise to payer.
export function spendByPerson(db: DB, month: string): { A: number; B: number; joint: number } {
  const res = { A: 0, B: 0, joint: 0 }
  for (const t of db.transactions) {
    if (t.entryType !== 'expense' || !inMonth(t, month)) continue
    if (t.benefits === 'joint') res.joint += t.amount
    else res[t.payer] += t.amount
  }
  return res
}

// Net balance between partners. Positive => B owes A; negative => A owes B.
// A paying for something that benefits 'partner' => B owes full; 'joint' => B owes half.
export function whoOwesWhom(db: DB): number {
  let balance = 0 // + means B owes A
  for (const t of db.transactions) {
    if (t.entryType !== 'expense') continue
    const share = t.benefits === 'joint' ? t.amount / 2 : t.benefits === 'partner' ? t.amount : 0
    if (share === 0) continue
    balance += t.payer === 'A' ? share : -share
  }
  return Math.round(balance)
}

export function accountBalance(db: DB, accountId: string): number {
  const acc = db.accounts.find((a) => a.id === accountId)
  if (!acc) return 0
  let bal = acc.openingBalance
  for (const t of db.transactions) {
    if (t.accountId !== accountId) continue
    if (t.entryType === 'income') bal += t.amount
    else if (t.entryType === 'expense') bal -= t.amount
  }
  return bal
}

export function netWorth(db: DB): number {
  const cash = db.accounts.reduce((s, a) => s + accountBalance(db, a.id), 0)
  const invest = db.investments.reduce((s, i) => s + i.current, 0)
  const debt = db.debts.reduce((s, d) => s + d.remaining, 0)
  return cash + invest - debt
}
