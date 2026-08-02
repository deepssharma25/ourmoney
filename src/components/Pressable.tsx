import { motion } from 'motion/react'
import type { ComponentPropsWithoutRef } from 'react'
import { springBouncy } from '../lib/motion'

type PressableProps = ComponentPropsWithoutRef<typeof motion.button>

// A button that springs inward on press — the core tactile primitive.
export default function Pressable({ children, ...props }: PressableProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      whileHover={{ scale: 1.02 }}
      transition={springBouncy}
      {...props}
    >
      {children}
    </motion.button>
  )
}
