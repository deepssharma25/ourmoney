import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { springBouncy } from '../lib/motion'

const items = [
  { to: '/', label: 'Home', icon: HomeIcon },
  { to: '/budgets', label: 'Budgets', icon: BudgetIcon },
  { to: '/goals', label: 'Goals', icon: GoalIcon },
  { to: '/more', label: 'More', icon: MoreIcon },
]

export default function BottomNav() {
  const location = useLocation()

  return (
    <div className="fixed bottom-0 left-0 right-0 flex justify-center pb-5 pt-2 pointer-events-none z-40">
      <nav
        className="pointer-events-auto flex items-center gap-1 px-2 py-2 rounded-full relative"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-lg)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {items.slice(0, 2).map((item) => (
          <NavItem key={item.to} {...item} active={location.pathname === item.to} />
        ))}

        {/* Center FAB */}
        <NavLink to="/add" className="mx-1">
          <motion.span
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.06, rotate: 90 }}
            transition={springBouncy}
            className="w-14 h-14 rounded-full flex items-center justify-center text-2xl -mt-1"
            style={{ background: 'var(--accent-joint)', color: 'var(--bg)', boxShadow: 'var(--glow-joint)' }}
          >
            +
          </motion.span>
        </NavLink>

        {items.slice(2).map((item) => (
          <NavItem key={item.to} {...item} active={location.pathname === item.to} />
        ))}
      </nav>
    </div>
  )
}

function NavItem({
  to,
  label,
  icon: Icon,
  active,
}: {
  to: string
  label: string
  icon: () => React.ReactNode
  active: boolean
}) {
  return (
    <NavLink to={to} className="relative">
      <motion.span
        whileTap={{ scale: 0.9 }}
        className="relative flex flex-col items-center justify-center gap-0.5 w-16 h-14 rounded-full text-[10px] font-semibold z-10"
        style={{ color: active ? 'var(--accent-joint)' : 'var(--text-muted)' }}
      >
        {active && (
          <motion.span
            layoutId="nav-pill"
            transition={springBouncy}
            className="absolute inset-0 rounded-full -z-10"
            style={{ background: 'var(--accent-joint-soft)' }}
          />
        )}
        <Icon />
        {label}
      </motion.span>
    </NavLink>
  )
}

const iconProps = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function HomeIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
    </svg>
  )
}
function BudgetIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3 12a9 9 0 1 0 9-9v9z" />
    </svg>
  )
}
function GoalIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </svg>
  )
}
function MoreIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </svg>
  )
}
