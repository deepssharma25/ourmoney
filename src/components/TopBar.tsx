import { useLocation, useNavigate } from 'react-router-dom'
import { secondaryPaths, titleForPath } from '../lib/nav'
import { toggleMenu } from '../lib/uiStore'
import { BackIcon, MenuIcon } from './navIcons'

// Mobile / tablet top bar. Desktop uses the sidebar instead (this is lg:hidden).
export default function TopBar() {
  const loc = useLocation()
  const navigate = useNavigate()
  const isSecondary = secondaryPaths.includes(loc.pathname)

  return (
    <div
      className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-14 px-4"
      style={{ background: 'color-mix(in srgb, var(--bg) 85%, transparent)', backdropFilter: 'blur(10px)', borderBottom: isSecondary ? '1px solid var(--border)' : 'none' }}
    >
      {isSecondary ? (
        <>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 -ml-1 pr-2 py-1 text-sm font-medium"
            style={{ color: 'var(--text)' }}
          >
            <BackIcon />
            Back
          </button>
          <span className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>
            {titleForPath(loc.pathname)}
          </span>
          <span className="w-14" />
        </>
      ) : (
        <>
          <span className="flex items-center gap-2">
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold"
              style={{ background: 'var(--accent-joint)', color: 'var(--bg)', fontFamily: 'var(--font-display)' }}
            >
              OM
            </span>
            <span className="text-sm font-semibold" style={{ fontFamily: 'var(--font-display)' }}>OurMoney</span>
          </span>
          <button
            onClick={toggleMenu}
            aria-label="Menu"
            className="w-9 h-9 flex items-center justify-center rounded-full"
            style={{ color: 'var(--text)', background: 'var(--surface)' }}
          >
            <MenuIcon />
          </button>
        </>
      )}
    </div>
  )
}
