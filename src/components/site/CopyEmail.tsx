import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { duration, ease } from "@/lib/motion"
import { cn } from "@/lib/utils"

type CopyState = "idle" | "copied" | "error"

const RESET_AFTER_MS = 2000

/**
 * The email address as a copy-to-clipboard control. Behavior ported from
 * SmoothUI's button-copy (smoothui.dev/r/button-copy.json): the icon swaps
 * Copy → Check with a short vertical blur, and a polite live region announces
 * the result. Ported rather than installed because button-copy builds on
 * smooth-button, which pulls in SmoothUI's own color tokens. Its fake
 * "copying…" delay is dropped: the clipboard is instant.
 */
export function CopyEmail({ email, className }: { email: string; className?: string }) {
  const [state, setState] = useState<CopyState>("idle")
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const reduce = useReducedMotion()

  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(email)
      setState("copied")
    } catch {
      setState("error")
    }
    timer.current = setTimeout(() => setState("idle"), RESET_AFTER_MS)
  }

  const blur = reduce ? {} : { filter: "blur(4px)" }
  const swap = {
    initial: { opacity: 0, y: -12, ...blur },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: 12, ...blur },
    transition: { duration: reduce ? 0 : duration.fast, ease: ease.out },
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-x-2", className)}>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={copy}
        className="-ml-3 font-normal text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground"
      >
        <span>{email}</span>
        <span aria-hidden="true" className="relative grid size-4 place-items-center overflow-hidden">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={state === "copied" ? "check" : "copy"} className="grid place-items-center" {...swap}>
              {state === "copied" ? <Check className="size-4 text-accent" /> : <Copy className="size-4" />}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="sr-only">Copy email address</span>
      </Button>
      <span role="status" aria-live="polite" className="text-sm text-muted-foreground">
        <AnimatePresence>
          {state !== "idle" && (
            <motion.span
              key={state}
              className="inline-block"
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : duration.fast, ease: ease.out }}
            >
              {state === "copied" ? "Copied" : "Couldn't copy. Use the Email button instead."}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </div>
  )
}
