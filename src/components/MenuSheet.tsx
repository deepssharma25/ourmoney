import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { secondaryNav } from '../lib/nav'
import { useMenuOpen, closeMenu } from '../lib/uiStore'
import { listContainer, listItem } from '../lib/motion'

// Mobile overlay for the secondary destinations, opened from the TopBar ☰.
export default function MenuSheet() {
  const open = useMenuOpen()
  const navigate = useNavigate()

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeMenu}
            className="fixed inset-0 z-50 lg:hidden"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }}
          />
          <motion.div
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 40 }}
            className="fixed z-50 inset-x-0 top-0 lg:hidden rounded-b-[26px] px-4 pt-14 pb-5"
            style={{ background: 'var(--bg-2)', borderBottom: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)' }}
          >
            <p className="text-xs uppercase tracking-wide px-2 mb-3" style={{ color: 'var(--text-muted)' }}>More</p>
            <motion.div variants={listContainer} initial="hidden" animate="show" className="flex flex-col gap-2">
              {secondaryNav.map(({ to, label, Icon, hint }) => (
                <motion.button
                  key={to}
                  variants={listItem}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { closeMenu(); navigate(to) }}
                  className="flex items-center gap-3 px-3 py-3 rounded-[16px] text-left"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
                >
                  <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'var(--accent-joint-soft)', color: 'var(--accent-joint)' }}>
                    <Icon />
                  </span>
                  <span>
                    <span className="block text-sm font-medium" style={{ color: 'var(--text)' }}>{label}</span>
                    <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>{hint}</span>
                  </span>
                </motion.button>
              ))}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
