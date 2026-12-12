import { motion, useReducedMotion } from "motion/react"
import type { ReactNode } from "react"
import { duration, ease } from "@/lib/motion"

/**
 * One route's page, faded and lifted in, and out again on navigation.
 * App renders it inside <AnimatePresence mode="wait"> keyed on the pathname,
 * so the old page finishes its exit before the new one enters. Layout that
 * depends on the route (the header offset) is passed in as className, so the
 * exiting page keeps its own until it's gone. Reduced motion: fade only (the
 * global MotionConfig would snap the 12px shift rather than drop it).
 */
export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  const shift = useReducedMotion() ? 0 : 12
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: shift }}
      animate={{ opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.out } }}
      exit={{ opacity: 0, y: -shift, transition: { duration: duration.fast, ease: ease.standard } }}
    >
      {children}
    </motion.div>
  )
}
