import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { secondaryPaths, titleForPath } from '../lib/nav'
import { openAdd, toggleMenu } from '../lib/uiStore'
import { BackIcon, MenuIcon } from './navIcons'

// Persistent top bar on every screen. Holds the primary "+ Add" action
// pinned top-right (all sizes), plus back/title and the ☰ menu on mobile.
export default function TopBar() {
  const loc = useLocation()
  const navigate = useNavigate()
  const isSecondary = secondaryPaths.includes(loc.pathname)

  return (
    <div
      className="sticky top-0 z-30 flex items-center justify-between gap-3 h-14 px-4 lg:px-8"
      style={{
        background: 'color-mix(in srgb, var(--bg) 82%, transparent)',
        backdropFilter: 'blur(10px)',
        borderBottom: isSecondary ? '1px solid var(--border)' : 'none',
      }}
    >
      {/* Left: back+title on secondary pages; brand on mobile primary pages */}
      <div className="flex items-center gap-2 min-w-0">
        {isSecondary ? (
          <>
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1 -ml-1 py-1 text-sm font-medium"
              style={{ color: 'var(--text)' }}
            >
              <BackIcon />
              <span className="hidden sm:inline">Back</span>
            </button>
            <span className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>
              {titleForPath(loc.pathname)}
            </span>
          </>
        ) : (
          <span className="lg:hidden flex items-center gap-2">
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold"
              style={{ background: 'var(--accent-joint)', color: 'var(--bg)', fontFamily: 'var(--font-display)' }}
            >
              OM
            </span>
            <span className="text-sm font-semibold" style={{ fontFamily: 'var(--font-display)' }}>OurMoney</span>
          </span>
        )}
      </div>

      {/* Right: primary Add action (all sizes) + menu (mobile only) */}
      <div className="flex items-center gap-2 shrink-0">
        <motion.button
          onClick={openAdd}
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.03 }}
          className="flex items-center gap-1.5 pl-3 pr-4 py-2 rounded-full text-sm font-semibold"
          style={{ background: 'var(--accent-joint)', color: 'var(--bg)', boxShadow: 'var(--glow-joint)' }}
        >
          <span className="text-base leading-none">+</span> Add
        </motion.button>
        <button
          onClick={toggleMenu}
          aria-label="Menu"
          className="lg:hidden w-9 h-9 flex items-center justify-center rounded-full"
          style={{ color: 'var(--text)', background: 'var(--surface)' }}
        >
          <MenuIcon />
        </button>
      </div>
    </div>
  )
}
