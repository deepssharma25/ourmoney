export function formatMoney(amount: number, withSign = false): string {
  const abs = Math.abs(Math.round(amount))
  const s = '₹' + abs.toLocaleString('en-IN')
  if (!withSign) return s
  return (amount < 0 ? '−' : '+') + s
}

export function currentMonth(): string {
  return new Date().toISOString().slice(0, 7) // YYYY-MM
}

export function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

export function today(): string {
  return new Date().toISOString().slice(0, 10)
}

export function relativeDate(date: string): string {
  const d = new Date(date + 'T00:00:00')
  const now = new Date()
  const diff = Math.round((now.setHours(0, 0, 0, 0) - d.getTime()) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return `${diff} days ago`
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}
