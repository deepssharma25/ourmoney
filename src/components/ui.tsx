import type { ReactNode, InputHTMLAttributes } from 'react'
import { motion } from 'motion/react'
import { spring } from '../lib/motion'

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring}
      className="flex items-start justify-between gap-4 mb-6"
    >
      <div>
        <h1 className="text-2xl lg:text-3xl" style={{ fontFamily: 'var(--font-display)' }}>
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </motion.div>
  )
}

export function Card({ children, className = '', ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-[20px] p-4 ${className}`}
      style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}
      {...rest}
    >
      {children}
    </div>
  )
}

export function EmptyState({ icon = '✦', title, hint }: { icon?: string; title: string; hint?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={spring}
      className="p-8 rounded-[24px] text-center"
      style={{ background: 'var(--surface)', border: '1px dashed var(--border-strong)' }}
    >
      <div
        className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center text-2xl"
        style={{ background: 'var(--accent-joint-soft)' }}
      >
        {icon}
      </div>
      <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
        {title}
      </p>
      {hint && (
        <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
          {hint}
        </p>
      )}
    </motion.div>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-wide mb-1.5" style={{ color: 'var(--text-muted)' }}>
        {label}
      </span>
      {children}
    </label>
  )
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full px-3.5 py-3 rounded-[14px] text-sm outline-none ${props.className ?? ''}`}
      style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)' }}
      onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--accent-joint)')}
      onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
    />
  )
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; color?: string }[]
}) {
  return (
    <div className="flex gap-1.5 p-1 rounded-[14px]" style={{ background: 'var(--surface-2)' }}>
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className="relative flex-1 py-2 rounded-[10px] text-xs font-semibold z-10"
            style={{ color: active ? 'var(--bg)' : 'var(--text-muted)' }}
          >
            {active && (
              <motion.span
                layoutId={`seg-${options.map((o) => o.value).join('')}`}
                transition={spring}
                className="absolute inset-0 rounded-[10px] -z-10"
                style={{ background: opt.color ?? 'var(--accent-joint)' }}
              />
            )}
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export function Button({
  children,
  variant = 'primary',
  ...rest
}: { children: ReactNode; variant?: 'primary' | 'ghost' } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const styles =
    variant === 'primary'
      ? { background: 'var(--accent-joint)', color: 'var(--bg)', boxShadow: 'var(--glow-joint)' }
      : { background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border-strong)' }
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className="w-full py-3.5 rounded-[16px] text-sm font-semibold disabled:opacity-40"
      style={styles}
      {...(rest as React.ComponentProps<typeof motion.button>)}
    >
      {children}
    </motion.button>
  )
}

export function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--surface-2)' }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(pct, 100)}%` }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="h-full rounded-full"
        style={{ background: color }}
      />
    </div>
  )
}
