import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { hasPinSet, setPin, verifyPin } from '../lib/pin'
import { spring, springBouncy } from '../lib/motion'

const PIN_LENGTH = 6
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back']

export default function PinLock({ onUnlock }: { onUnlock: () => void }) {
  const [mode] = useState<'set' | 'enter'>(hasPinSet() ? 'enter' : 'set')
  const [pin, setPinValue] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [stage, setStage] = useState<'first' | 'confirm'>('first')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(0)

  const digits = stage === 'confirm' ? confirmPin : pin

  function fail(message: string) {
    setError(message)
    setShake((s) => s + 1)
  }

  async function submitIfReady(nextDigits: string) {
    if (nextDigits.length !== PIN_LENGTH) return

    if (mode === 'enter') {
      if (await verifyPin(nextDigits)) onUnlock()
      else {
        fail('That PIN doesn’t match — try again.')
        setTimeout(() => setPinValue(''), 320)
      }
      return
    }

    if (stage === 'first') {
      setStage('confirm')
      return
    }

    if (nextDigits === pin) {
      await setPin(nextDigits)
      onUnlock()
    } else {
      fail('Those two didn’t match — let’s start over.')
      setTimeout(() => {
        setPinValue('')
        setConfirmPin('')
        setStage('first')
      }, 320)
    }
  }

  function onPad(d: string) {
    setError('')
    if (d === 'back') {
      if (stage === 'confirm') setConfirmPin((p) => p.slice(0, -1))
      else setPinValue((p) => p.slice(0, -1))
      return
    }
    const next = digits + d
    if (next.length > PIN_LENGTH) return
    if (stage === 'confirm') setConfirmPin(next)
    else setPinValue(next)
    submitIfReady(next)
  }

  // Keep a ref to the latest onPad so the keydown listener never goes stale.
  const onPadRef = useRef(onPad)
  useEffect(() => {
    onPadRef.current = onPad
  })

  // Let the household type the PIN on a physical keyboard, not just tap.
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault()
        onPadRef.current(e.key)
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        onPadRef.current('back')
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const title =
    mode === 'enter'
      ? 'Welcome back'
      : stage === 'first'
        ? 'Set a household PIN'
        : 'Enter it once more'

  const subtitle =
    mode === 'enter'
      ? 'Enter your shared PIN to unlock'
      : stage === 'first'
        ? 'One PIN, shared between the two of you'
        : 'Just to be sure it’s right'

  return (
    <div
      className="min-h-svh flex flex-col items-center justify-center gap-10 px-6 relative overflow-hidden"
      style={{ background: 'var(--bg)' }}
    >
      {/* Ambient glow behind the lock */}
      <div
        aria-hidden
        className="absolute -top-32 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--accent-joint-soft), transparent 70%)', opacity: 0.6, filter: 'blur(40px)' }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
        className="text-center relative"
      >
        <div
          className="w-16 h-16 rounded-3xl mx-auto mb-6 flex items-center justify-center text-2xl font-semibold"
          style={{ background: 'var(--accent-joint)', color: 'var(--bg)', boxShadow: 'var(--glow-joint)', fontFamily: 'var(--font-display)' }}
        >
          OM
        </div>
        <AnimatePresence mode="wait">
          <motion.h1
            key={title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="text-[26px] mb-1.5"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}
          >
            {title}
          </motion.h1>
        </AnimatePresence>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {subtitle}
        </p>
      </motion.div>

      {/* PIN dots */}
      <motion.div
        key={shake}
        animate={error ? { x: [0, -10, 10, -8, 8, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="flex gap-3.5 relative"
      >
        {Array.from({ length: PIN_LENGTH }).map((_, i) => {
          const filled = i < digits.length
          return (
            <motion.div
              key={i}
              animate={{
                scale: filled ? 1 : 0.7,
                backgroundColor: filled ? 'var(--accent-joint)' : 'var(--surface-2)',
              }}
              transition={springBouncy}
              className="w-4 h-4 rounded-full"
              style={{ boxShadow: filled ? 'var(--glow-joint)' : 'none' }}
            />
          )
        })}
      </motion.div>

      <div className="h-5 -my-4">
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm text-center"
              style={{ color: 'var(--attention)' }}
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-4 relative">
        {KEYS.map((d, i) =>
          d === '' ? (
            <div key={i} />
          ) : (
            <motion.button
              key={i}
              onClick={() => onPad(d)}
              whileTap={{ scale: 0.88 }}
              whileHover={{ scale: 1.05 }}
              transition={springBouncy}
              className="w-[72px] h-[72px] rounded-full text-xl font-medium flex items-center justify-center"
              style={{
                background: d === 'back' ? 'transparent' : 'var(--surface)',
                color: 'var(--text)',
                border: d === 'back' ? 'none' : '1px solid var(--border)',
                boxShadow: d === 'back' ? 'none' : 'var(--shadow-sm)',
              }}
            >
              {d === 'back' ? '⌫' : d}
            </motion.button>
          ),
        )}
      </div>
    </div>
  )
}
