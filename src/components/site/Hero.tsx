import { motion } from "motion/react"
import type { ReactNode } from "react"
import { WordReveal } from "@/components/site/ScrollText"
import { rise } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * Interior page hero (Work, About, Contact, not-found states). Minimal, type-led
 * layout after SmoothUI's header-6, with no gradient text or background effects.
 * Entrance order: eyebrow → headline word by word (WordReveal) → subhead →
 * actions, all on the motion.ts tokens.
 */
export function Hero({
  eyebrow,
  headline,
  subhead,
  dark = false,
  size = "default",
  children,
}: {
  eyebrow?: string
  headline: string
  subhead?: string
  dark?: boolean
  size?: "default" | "xl"
  children?: ReactNode
}) {
  return (
    <section
      className={cn(
        "px-page py-24 sm:py-32",
        dark && "bg-foreground text-background"
      )}
    >
      <div className={cn("mx-auto", size === "xl" ? "max-w-5xl" : "max-w-4xl")}>
        {eyebrow && (
          <motion.p
            {...rise(0, 8)}
            className={cn(
              "mb-4 text-sm font-medium uppercase tracking-widest",
              dark ? "text-background/60" : "text-muted-foreground"
            )}
          >
            {eyebrow}
          </motion.p>
        )}
        <WordReveal
          as="h1"
          text={headline}
          trigger="mount"
          keepLeading
          delay={0.1}
          className={cn(
            "font-display font-semibold leading-[0.98] tracking-tight",
            size === "xl"
              ? "text-5xl sm:text-7xl lg:text-8xl"
              : "text-4xl sm:text-6xl"
          )}
        />
        {subhead && (
          <motion.p
            {...rise(0.35)}
            className={cn(
              "mt-6 max-w-2xl text-lg",
              dark ? "text-background/80" : "text-muted-foreground"
            )}
          >
            {subhead}
          </motion.p>
        )}
        {children && (
          <motion.div {...rise(0.45)} className="mt-8">
            {children}
          </motion.div>
        )}
      </div>
    </section>
  )
}
