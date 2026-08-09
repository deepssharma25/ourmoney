// Local-first domain model. Mirrors the Supabase schema in
// supabase/migrations/0001_init.sql so a backend can swap in without a
// UI rewrite. Persons are simplified to 'A' | 'B' | 'joint' for the MVP.

export type Person = 'A' | 'B'
export type Beneficiary = 'self' | 'partner' | 'joint'
export type EntryType = 'expense' | 'income' | 'transfer'
export type AccountType = 'bank' | 'credit' | 'cash' | 'wallet'
export type Ownership = 'individual' | 'joint'

export interface Account {
  id: string
  name: string
  type: AccountType
  ownership: Ownership
  owner: Person | null // null when joint
  openingBalance: number
}

export interface Category {
  id: string
  name: string
  color: string
  keywords: string[] // for auto-categorization
}

export interface Transaction {
  id: string
  accountId: string
  categoryId: string | null
  amount: number
  date: string // YYYY-MM-DD
  payer: Person
  benefits: Beneficiary
  entryType: EntryType
  note: string
  createdAt: string
}

export interface Budget {
  id: string
  categoryId: string
  month: string // YYYY-MM
  amount: number
  rollover: boolean
}

export interface GoalContribution {
  amount: number
  date: string
}

export interface Goal {
  id: string
  name: string
  type: 'trip' | 'emergency' | 'custom'
  targetAmount: number
  targetDate: string | null
  priority: number
  contributions: GoalContribution[]
  // trip-only extras
  destination?: string
  breakdown?: { label: string; amount: number }[]
}

export interface Investment {
  id: string
  name: string
  type: 'sip' | 'stock' | 'fd' | 'pf' | 'gold' | 'real_estate'
  owner: Person | null
  invested: number
  current: number
}

export interface Debt {
  id: string
  name: string
  principal: number
  rate: number
  emi: number
  tenureMonths: number
  remaining: number
}

export interface Subscription {
  id: string
  name: string
  amount: number
  frequency: 'monthly' | 'quarterly' | 'yearly'
  nextDue: string
}

export interface Settings {
  names: { A: string; B: string }
  currency: string
}

export interface DB {
  settings: Settings
  accounts: Account[]
  categories: Category[]
  transactions: Transaction[]
  budgets: Budget[]
  goals: Goal[]
  investments: Investment[]
  debts: Debt[]
  subscriptions: Subscription[]
}
