import { useRef } from "react"
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react"
import { duration, ease, wordStagger } from "@/lib/motion"
import { cn } from "@/lib/utils"

const CHAR_SPAN = 0.5
const CHAR_STAGGER = 0.1

function Char({
  char,
  index,
  total,
  progress,
}: {
  char: string
  index: number
  total: number
  progress: MotionValue<number>
}) {
  // Mirrors a GSAP scrubbed stagger: each char gets its own slice of the
  // timeline, offset by the stagger and normalised to the full duration.
  const duration = CHAR_SPAN + CHAR_STAGGER * (total - 1)
  const start = (index * CHAR_STAGGER) / duration
  const end = (index * CHAR_STAGGER + CHAR_SPAN) / duration
  const opacity = useTransform(progress, [start, end], [0.2, 1])
  return <motion.span style={{ opacity }}>{char}</motion.span>
}

/** Big statement whose characters fill in (0.2 → 1 opacity) as it moves
 *  up the screen. Scroll-scrubbed, from references/scroll-columns-demo.html. */
export function ScrollHighlight({
  text,
  as: Tag = "h2",
  className,
}: {
  text: string
  as?: "h2" | "p"
  className?: string
}) {
  const ref = useRef<HTMLHeadingElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "start 0.3"] })

  if (reduce) return <Tag className={className}>{text}</Tag>

  const words = text.split(/(\s+)/)
  const total = text.replace(/\s+/g, "").length
  let i = 0

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((part, w) =>
        /\s+/.test(part) ? (
          part
        ) : (
          <span key={w} aria-hidden="true" className="inline-block whitespace-nowrap">
            {[...part].map((ch) => (
              <Char key={i} char={ch} index={i++} total={total} progress={scrollYProgress} />
            ))}
          </span>
        )
      )}
    </Tag>
  )
}

/**
 * Heading that rises in word by word, each word from behind its own mask.
 * The site's one word-reveal: Home hero, interior heroes, section headings
 * and the footer CTA all use it.
 *
 * Per word rather than per line (SmoothUI's mask-reveal-up), so Notion-driven
 * headlines reflow at any width without hand-placed line breaks. `trigger`
 * follows mask-reveal-up's `triggerOnView`: "view" (default) plays the first
 * time it scrolls into view, "mount" plays straight away, for above-the-fold
 * heroes.
 */
export function WordReveal({
  text,
  as = "h2",
  className,
  delay = 0,
  trigger = "view",
  keepLeading = false,
}: {
  text: string
  as?: "h1" | "h2" | "h3" | "p"
  className?: string
  delay?: number
  trigger?: "view" | "mount"
  /** Cancel the masks' descender padding so lines keep the heading's own
   *  line-height (as plain text would). Off by default, where the extra
   *  0.08em per line is already part of the look. */
  keepLeading?: boolean
}) {
  const reduce = useReducedMotion()
  const Tag = motion[as]
  const play =
    trigger === "mount"
      ? { animate: "shown" }
      : { whileInView: "shown", viewport: { once: true, margin: "0px 0px -15% 0px" } }

  return (
    <Tag
      className={cn(className)}
      aria-label={text}
      initial="hidden"
      {...play}
      transition={{ staggerChildren: wordStagger, delayChildren: delay }}
    >
      {text
        .trim()
        .split(/\s+/)
        .map((word, i) => (
          <span key={i} aria-hidden="true" className={cn("inline-block overflow-hidden pb-[0.08em] align-top", keepLeading && "-mb-[0.08em]")}>
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: reduce ? 0 : "110%" },
                shown: { y: 0, transition: { duration: duration.slow, ease: ease.reveal } },
              }}
            >
              {word}
            </motion.span>
            {/* Non-breaking: a plain trailing space collapses inside an inline-block. */}
            {"\u00a0"}
          </span>
        ))}
    </Tag>
  )
}
