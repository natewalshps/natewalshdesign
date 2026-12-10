import { useId, useState, type FormEvent } from "react"
import { Lock } from "lucide-react"
import { motion, useAnimationControls, useReducedMotion } from "motion/react"
import Dialog, { DialogClose, DialogDescription, DialogTitle } from "@/components/smoothui/dialog"
import { Button } from "@/components/ui/button"
import { unlockPrivateAccess } from "@/lib/private-access"
import { ease } from "@/lib/motion"

/**
 * Password prompt for private client demos, as a modal over the current page.
 * Built on SmoothUI's Dialog (Base UI: focus trap, Escape, scroll lock and
 * focus return come with it). Password only, no username.
 *
 * `onUnlock` runs after a correct password; closing any other way calls
 * `onOpenChange(false)`.
 */
export function PrivateAccessDialog({
  open,
  onOpenChange,
  onUnlock,
  caseStudyName,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUnlock: () => void
  caseStudyName?: string
}) {
  const [password, setPassword] = useState("")
  const [error, setError] = useState(false)
  const reduce = useReducedMotion()
  const shake = useAnimationControls()
  const inputId = useId()
  const errorId = useId()

  function handleOpenChange(next: boolean) {
    if (!next) {
      setPassword("")
      setError(false)
    }
    onOpenChange(next)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (unlockPrivateAccess(password)) {
      setPassword("")
      setError(false)
      onUnlock()
      return
    }
    setError(true)
    if (!reduce) {
      // A short horizontal shake: the "wrong password" cue from OS sign-in sheets.
      void shake.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.4, ease: ease.standard } })
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange} className="gap-6 p-7 sm:max-w-md">
      <div className="flex flex-col gap-2 pr-6">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <Lock aria-hidden="true" className="size-3.5 text-accent" />
          Private client demo
        </p>
        <DialogTitle className="font-display text-2xl font-semibold leading-tight tracking-[-0.03em]">
          {caseStudyName ? `${caseStudyName} is client-restricted.` : "This case study is client-restricted."}
        </DialogTitle>
        <DialogDescription className="text-base">
          Enter the password you were given to view it.
        </DialogDescription>
      </div>

      <motion.form animate={shake} onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
        <label htmlFor={inputId} className="sr-only">
          Password
        </label>
        <input
          id={inputId}
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          placeholder="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            if (error) setError(false)
          }}
          aria-invalid={error || undefined}
          aria-describedby={error ? errorId : undefined}
          className="h-11 rounded-md border border-border bg-background px-3 text-base outline-none transition-colors focus:border-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive"
        />
        <p id={errorId} role="alert" className="min-h-5 text-sm text-destructive">
          {error ? "That password didn't work. Check it and try again." : ""}
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <DialogClose render={<Button variant="ghost" size="lg" />}>Cancel</DialogClose>
          <Button type="submit" size="lg">
            View case study
          </Button>
        </div>
      </motion.form>
    </Dialog>
  )
}
