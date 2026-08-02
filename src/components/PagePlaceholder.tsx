import { motion } from 'motion/react'
import { spring } from '../lib/motion'

export default function PagePlaceholder({
  title,
  subtitle,
  phase,
}: {
  title: string
  subtitle: string
  phase: string
}) {
  return (
    <div className="px-5 pt-14 pb-32 max-w-md mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
        <h1 className="text-2xl mb-1" style={{ fontFamily: 'var(--font-display)' }}>
          {title}
        </h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
          {subtitle}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ ...spring, delay: 0.08 }}
        className="p-8 rounded-[26px] text-center"
        style={{ background: 'var(--surface)', border: '1px dashed var(--border-strong)' }}
      >
        <div
          className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center text-2xl"
          style={{ background: 'var(--accent-joint-soft)' }}
        >
          ✦
        </div>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Coming in <span style={{ color: 'var(--accent-joint)', fontWeight: 600 }}>{phase}</span>
        </p>
      </motion.div>
    </div>
  )
}
