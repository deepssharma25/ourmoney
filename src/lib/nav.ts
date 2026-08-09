import {
  HomeIcon, TransactionsIcon, BudgetIcon, GoalIcon,
  AccountsIcon, ReportsIcon, InvestIcon, BillsIcon, SettingsIcon,
} from '../components/navIcons'

// Primary destinations — the bottom bar and the top of the sidebar.
export const primaryNav = [
  { to: '/', label: 'Home', Icon: HomeIcon },
  { to: '/transactions', label: 'Transactions', Icon: TransactionsIcon },
  { to: '/budgets', label: 'Budgets', Icon: BudgetIcon },
  { to: '/goals', label: 'Goals', Icon: GoalIcon },
]

// Secondary destinations — behind the ☰ menu (mobile) / lower sidebar (desktop).
export const secondaryNav = [
  { to: '/accounts', label: 'Accounts', Icon: AccountsIcon, hint: 'Bank, card, cash, wallet' },
  { to: '/reports', label: 'Reports & Money Date', Icon: ReportsIcon, hint: 'Trends, net worth, recaps' },
  { to: '/investments', label: 'Investments & Debts', Icon: InvestIcon, hint: 'Holdings and payoff plans' },
  { to: '/subscriptions', label: 'Bills & Subscriptions', Icon: BillsIcon, hint: 'Renewals and reminders' },
  { to: '/settings', label: 'Settings', Icon: SettingsIcon, hint: 'Names, PIN, your data' },
]

export const secondaryPaths = secondaryNav.map((s) => s.to)

export function titleForPath(path: string): string {
  return secondaryNav.find((s) => s.to === path)?.label ?? ''
}
