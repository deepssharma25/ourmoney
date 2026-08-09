import { useSyncExternalStore } from 'react'
import type {
  DB, Account, Category, Transaction, Budget, Goal,
  GoalContribution, Investment, Debt, Subscription, Settings,
} from './types'
import { defaultCategories } from './categories'

const KEY = 'ourmoney_db_v1'

const emptyDB: DB = {
  settings: { names: { A: 'Deepika', B: 'Partner' }, currency: 'INR' },
  accounts: [],
  categories: defaultCategories,
  transactions: [],
  budgets: [],
  goals: [],
  investments: [],
  debts: [],
  subscriptions: [],
}

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...emptyDB, ...JSON.parse(raw) }
  } catch {
    // corrupt storage — fall back to empty
  }
  return structuredClone(emptyDB)
}

let state: DB = load()
const listeners = new Set<() => void>()

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // storage full / unavailable — keep in-memory
  }
}

function set(mutate: (db: DB) => DB) {
  state = mutate(state)
  persist()
  listeners.forEach((l) => l())
}

export function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useDB(): DB {
  return useSyncExternalStore(subscribe, () => state)
}

const uid = () => crypto.randomUUID()

// ---- Settings ----
export function updateSettings(patch: Partial<Settings>) {
  set((db) => ({ ...db, settings: { ...db.settings, ...patch } }))
}

// ---- Accounts ----
export function addAccount(a: Omit<Account, 'id'>) {
  set((db) => ({ ...db, accounts: [...db.accounts, { ...a, id: uid() }] }))
}
export function deleteAccount(id: string) {
  set((db) => ({
    ...db,
    accounts: db.accounts.filter((a) => a.id !== id),
    transactions: db.transactions.filter((t) => t.accountId !== id),
  }))
}

// ---- Categories ----
export function addCategory(c: Omit<Category, 'id'>) {
  set((db) => ({ ...db, categories: [...db.categories, { ...c, id: uid() }] }))
}

// ---- Transactions ----
export function addTransaction(t: Omit<Transaction, 'id' | 'createdAt'>) {
  set((db) => ({
    ...db,
    transactions: [{ ...t, id: uid(), createdAt: new Date().toISOString() }, ...db.transactions],
  }))
}
export function deleteTransaction(id: string) {
  set((db) => ({ ...db, transactions: db.transactions.filter((t) => t.id !== id) }))
}

// ---- Budgets (upsert by category + month) ----
export function setBudget(categoryId: string, month: string, amount: number, rollover: boolean) {
  set((db) => {
    const existing = db.budgets.find((b) => b.categoryId === categoryId && b.month === month)
    if (existing) {
      return {
        ...db,
        budgets: db.budgets.map((b) => (b.id === existing.id ? { ...b, amount, rollover } : b)),
      }
    }
    const b: Budget = { id: uid(), categoryId, month, amount, rollover }
    return { ...db, budgets: [...db.budgets, b] }
  })
}
export function removeBudget(id: string) {
  set((db) => ({ ...db, budgets: db.budgets.filter((b) => b.id !== id) }))
}

// ---- Goals ----
export function addGoal(g: Omit<Goal, 'id' | 'contributions'>) {
  set((db) => ({ ...db, goals: [...db.goals, { ...g, id: uid(), contributions: [] }] }))
}
export function addContribution(goalId: string, c: GoalContribution) {
  set((db) => ({
    ...db,
    goals: db.goals.map((g) =>
      g.id === goalId ? { ...g, contributions: [...g.contributions, c] } : g,
    ),
  }))
}
export function deleteGoal(id: string) {
  set((db) => ({ ...db, goals: db.goals.filter((g) => g.id !== id) }))
}

// ---- Investments / Debts / Subscriptions ----
export function addInvestment(i: Omit<Investment, 'id'>) {
  set((db) => ({ ...db, investments: [...db.investments, { ...i, id: uid() }] }))
}
export function deleteInvestment(id: string) {
  set((db) => ({ ...db, investments: db.investments.filter((i) => i.id !== id) }))
}
export function addDebt(d: Omit<Debt, 'id'>) {
  set((db) => ({ ...db, debts: [...db.debts, { ...d, id: uid() }] }))
}
export function deleteDebt(id: string) {
  set((db) => ({ ...db, debts: db.debts.filter((d) => d.id !== id) }))
}
export function addSubscription(s: Omit<Subscription, 'id'>) {
  set((db) => ({ ...db, subscriptions: [...db.subscriptions, { ...s, id: uid() }] }))
}
export function deleteSubscription(id: string) {
  set((db) => ({ ...db, subscriptions: db.subscriptions.filter((s) => s.id !== id) }))
}
