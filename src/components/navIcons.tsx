const p = {
  width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
}

export function HomeIcon() {
  return (<svg {...p}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></svg>)
}
export function TransactionsIcon() {
  return (<svg {...p}><path d="M7 8h10" /><path d="M7 12h10" /><path d="M7 16h6" /><rect x="3" y="4" width="18" height="16" rx="3" /></svg>)
}
export function BudgetIcon() {
  return (<svg {...p}><path d="M3 12a9 9 0 1 0 9-9v9z" /></svg>)
}
export function GoalIcon() {
  return (<svg {...p}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></svg>)
}
export function MenuIcon() {
  return (<svg {...p}><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></svg>)
}
export function BackIcon() {
  return (<svg {...p}><path d="M15 5l-7 7 7 7" /></svg>)
}
export function CloseIcon() {
  return (<svg {...p}><path d="M6 6l12 12" /><path d="M18 6L6 18" /></svg>)
}
export function AccountsIcon() {
  return (<svg {...p}><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18" /></svg>)
}
export function ReportsIcon() {
  return (<svg {...p}><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></svg>)
}
export function InvestIcon() {
  return (<svg {...p}><path d="M3 17l6-6 4 4 8-8" /><path d="M17 7h4v4" /></svg>)
}
export function BillsIcon() {
  return (<svg {...p}><path d="M17 3a2 2 0 0 1 2 2v16l-3-2-2 2-2-2-2 2-2-2-3 2V5a2 2 0 0 1 2-2z" /><path d="M9 8h6" /><path d="M9 12h6" /></svg>)
}
export function SettingsIcon() {
  return (<svg {...p}><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.3 1a7 7 0 0 0-1.7-1l-.3-2.6h-4l-.3 2.6a7 7 0 0 0-1.7 1l-2.3-1-2 3.4 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 1.7 1l.3 2.6h4l.3-2.6a7 7 0 0 0 1.7-1l2.3 1 2-3.4-2-1.5c.06-.33.1-.66.1-1z" /></svg>)
}
