import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { springBouncy } from '../lib/motion'
import { primaryNav } from '../lib/nav'

// Mobile + tablet-portrait navigation: 4 even tabs. The Add action lives in
// the TopBar now (no floating FAB). Hidden at lg+, where Sidebar takes over.
export default function BottomNav() {
  const location = useLocation()

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 flex justify-center pb-5 pt-2 pointer-events-none z-40">
      <nav
        className="pointer-events-auto flex items-center gap-1 px-2 py-2 rounded-full relative"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)', backdropFilter: 'blur(12px)' }}
      >
        {primaryNav.map((item) => (
          <NavItem key={item.to} {...item} active={location.pathname === item.to} />
        ))}
      </nav>
    </div>
  )
}

function NavItem({ to, label, Icon, active }: { to: string; label: string; Icon: () => React.ReactNode; active: boolean }) {
  return (
    <NavLink to={to} className="relative">
      <motion.span
        whileTap={{ scale: 0.9 }}
        className="relative flex flex-col items-center justify-center gap-0.5 w-[72px] h-14 rounded-full text-[10px] font-semibold z-10"
        style={{ color: active ? 'var(--accent-joint)' : 'var(--text-muted)' }}
      >
        {active && (
          <motion.span layoutId="nav-pill" transition={springBouncy} className="absolute inset-0 rounded-full -z-10" style={{ background: 'var(--accent-joint-soft)' }} />
        )}
        <Icon />
        {label}
      </motion.span>
    </NavLink>
  )
}
