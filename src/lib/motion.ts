import type { Transition, Variants } from 'motion/react'

// Shared spring vocabulary so motion feels consistent across the app.
export const spring: Transition = { type: 'spring', stiffness: 500, damping: 32, mass: 0.8 }
export const springSoft: Transition = { type: 'spring', stiffness: 260, damping: 26 }
export const springBouncy: Transition = { type: 'spring', stiffness: 600, damping: 18, mass: 0.7 }

// Cards entering a list: fade + rise, staggered by the parent.
export const listContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
}

export const listItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: springSoft },
}

// Full-page route transition.
export const pageVariants: Variants = {
  initial: { opacity: 0, y: 12 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.18 } },
}
