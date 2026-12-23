'use client'

import { motion } from 'motion/react'
import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
  as?: 'div' | 'li' | 'section'
}

/**
 * Fades content up once when it scrolls into view.
 * Reduced motion is handled globally by <MotionConfig reducedMotion="user">: movement is dropped
 * and only a short opacity fade remains (rendering the same element on server and client avoids hydration mismatches).
 */
export function Reveal({ children, delay = 0, className, y = 24, as = 'div' }: Props) {
  const Component = motion[as]
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Component>
  )
}
