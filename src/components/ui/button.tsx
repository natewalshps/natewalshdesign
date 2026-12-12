import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { duration, ease } from "@/lib/motion"

/**
 * Site button. Variants, sizes and tokens are ours (shadcn new-york base).
 * Interaction behavior is ported from SmoothUI's `smooth-button`
 * (smoothui.dev/r/smooth-button.json): press-scale feedback, a width-stable
 * loading state, larger touch targets on coarse pointers and a safe default
 * `type`. The registry item itself isn't installed because it depends on
 * `@smoothui/tokens`, a theme that would add a second color palette to
 * src/index.css. See docs/smoothui-migration-plan.md §2.
 */
const buttonVariants = cva(
  [
    "relative inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium tracking-tight outline-none",
    // Press feedback (from smooth-button): quick scale-down on :active, with
    // color changes on the same short transition.
    "transition-[transform,background-color,border-color,color,box-shadow,opacity] duration-150 ease-out-soft active:scale-[0.97]",
    "motion-reduce:transition-none motion-reduce:active:scale-100",
    "disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90",
        outline:
          "border border-border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        // Links don't scale on press: it reads as a glitch on inline text.
        link: "text-primary underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3 has-[>[data-label]>svg]:px-3",
        // Below 40px tall, so on touch screens an invisible ::after grows the
        // hit area to at least 40×40 without changing the layout.
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5 has-[>[data-label]>svg]:px-2.5 pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:-translate-1/2 pointer-coarse:after:size-full pointer-coarse:after:min-h-10 pointer-coarse:after:min-w-10 pointer-coarse:after:content-['']",
        lg: "h-11 rounded-md px-6 has-[>svg]:px-4 has-[>[data-label]>svg]:px-4 text-base",
        icon: "size-9 pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:-translate-1/2 pointer-coarse:after:size-full pointer-coarse:after:min-h-10 pointer-coarse:after:min-w-10 pointer-coarse:after:content-['']",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Spinner() {
  return (
    <svg aria-hidden="true" className="size-[1em] animate-spin motion-reduce:animate-none" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-90" d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeLinecap="round" strokeWidth="3" />
    </svg>
  )
}

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /**
     * Shows a spinner over the label. The label stays in place (only hidden),
     * so the button keeps its width. Also disables the button and sets
     * aria-busy. Ignored with `asChild`.
     */
    loading?: boolean
  }

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  type,
  children,
  ...props
}: ButtonProps) {
  const reduce = useReducedMotion()
  const classes = cn(buttonVariants({ variant, size, className }))

  if (asChild) {
    return (
      <Slot data-slot="button" className={classes} {...props}>
        {children}
      </Slot>
    )
  }

  return (
    <button
      data-slot="button"
      // A bare <button> inside a form submits by default; make that opt-in.
      type={type ?? "button"}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      <span
        data-label
        className={cn(
          "inline-flex items-center justify-center gap-[inherit] transition-opacity duration-150 ease-out-soft motion-reduce:transition-none",
          loading && "opacity-0"
        )}
      >
        {children}
      </span>
      <AnimatePresence initial={false}>
        {loading && (
          <motion.span
            key="spinner"
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
            initial={reduce ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={reduce ? { duration: 0 } : { duration: duration.press, ease: ease.out }}
          >
            <Spinner />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

export { Button, buttonVariants }
export type { ButtonProps }
