/**
 * Motion tokens: the single source for easing and timing across the site.
 *
 * Every `motion` transition (ours and any SmoothUI component pulled in from
 * the registry) should take its curve and duration from here, so the site
 * keeps one consistent feel. See docs/smoothui-migration-plan.md §2.
 *
 * The CSS-side equivalents live in src/index.css as --ease-* custom
 * properties; keep the two in step.
 */

type Bezier = readonly [number, number, number, number]

export const ease = {
  /** Signature in-out curve: loader wipe, menu panel, menu icon. */
  standard: [0.65, 0, 0.35, 1],
  /** Soft ease-out for entrances: page transitions, fades, card/section reveals. */
  out: [0.22, 1, 0.36, 1],
  /** Cubic ease-out for masked line/word reveals sliding up into place. */
  reveal: [0.215, 0.61, 0.355, 1],
  /** Sharper in-out for the rolling-text hover and editorial image wipes. */
  roll: [0.7, 0, 0.2, 1],
} as const satisfies Record<string, Bezier>

/** Durations in seconds. */
export const duration = {
  /** Micro-feedback: button press, spinner swap. CSS twin: `duration-150`. */
  press: 0.15,
  fast: 0.3,
  base: 0.45,
  slow: 0.9,
} as const

/** Seconds between words in a WordReveal headline. */
export const wordStagger = 0.06

/**
 * Entrance props for a supporting line (eyebrow, subhead, actions) that rises
 * in on mount: `<motion.p {...rise(0.3)}>`. Spread onto any motion element.
 * Under reduced motion, MotionConfig drops the y travel and keeps the fade.
 */
export function rise(delay = 0, distance = 12) {
  return {
    initial: { opacity: 0, y: distance },
    animate: { opacity: 1, y: 0 },
    transition: { duration: duration.base, delay, ease: ease.out },
  } as const
}
