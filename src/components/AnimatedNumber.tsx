import { useEffect } from 'react'
import { animate, useMotionValue, useTransform, motion } from 'motion/react'

// Count-up number that springs from 0 to `value` on mount / when value changes.
export default function AnimatedNumber({
  value,
  prefix = '',
  className,
}: {
  value: number
  prefix?: string
  className?: string
}) {
  const count = useMotionValue(0)
  const rounded = useTransform(count, (v) =>
    prefix + Math.round(v).toLocaleString('en-IN'),
  )

  useEffect(() => {
    const controls = animate(count, value, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
    })
    return controls.stop
  }, [count, value])

  return <motion.span className={className}>{rounded}</motion.span>
}
