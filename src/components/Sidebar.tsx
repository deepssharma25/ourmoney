import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { springBouncy } from '../lib/motion'
import { primaryNav, secondaryNav } from '../lib/nav'
import { openAdd } from '../lib/uiStore'

// Desktop / tablet-landscape navigation. Shown at lg+; BottomNav covers smaller.
export default function Sidebar() {
  const location = useLocation()

  return (
    <aside
      className="hidden lg:flex fixed left-0 top-0 h-full w-60 flex-col gap-1 px-4 py-8 z-40 overflow-y-auto"
      style={{ borderRight: '1px solid var(--border)', background: 'var(--bg-2)' }}
    >
      <div className="flex items-center gap-2.5 px-2 mb-7">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-semibold" style={{ background: 'var(--accent-joint)', color: 'var(--bg)', fontFamily: 'var(--font-display)', boxShadow: 'var(--glow-joint)' }}>OM</div>
        <span className="text-lg" style={{ fontFamily: 'var(--font-display)' }}>OurMoney</span>
      </div>

      {primaryNav.map((item) => <SideItem key={item.to} {...item} active={location.pathname === item.to} />)}

      <button onClick={openAdd} className="mt-3 mb-4">
        <motion.span
          whileTap={{ scale: 0.96 }}
          whileHover={{ scale: 1.02 }}
          transition={springBouncy}
          className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl text-sm font-semibold"
          style={{ background: 'var(--accent-joint)', color: 'var(--bg)', boxShadow: 'var(--glow-joint)' }}
        >
          <span className="text-lg leading-none">+</span> Add transaction
        </motion.span>
      </button>

      <p className="text-[11px] uppercase tracking-wide px-3 mb-1 mt-2" style={{ color: 'var(--text-muted)' }}>More</p>
      {secondaryNav.map((item) => <SideItem key={item.to} {...item} active={location.pathname === item.to} />)}
    </aside>
  )
}

function SideItem({ to, label, Icon, active }: { to: string; label: string; Icon: () => React.ReactNode; active: boolean }) {
  return (
    <NavLink to={to} className="relative">
      <motion.span
        whileTap={{ scale: 0.97 }}
        className="relative flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium z-10"
        style={{ color: active ? 'var(--accent-joint)' : 'var(--text-muted)' }}
      >
        {active && (
          <motion.span layoutId="side-pill" transition={springBouncy} className="absolute inset-0 rounded-2xl -z-10" style={{ background: 'var(--accent-joint-soft)' }} />
        )}
        <Icon />
        <span className="truncate">{label}</span>
      </motion.span>
    </NavLink>
  )
}
