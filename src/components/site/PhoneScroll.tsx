import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react"
import { ease } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * Scroll-driven mobile showcase. A phone frame pins to the middle of the
 * viewport while the section scrolls past, and a tall static screenshot
 * (a full-length mobile comp) slides up inside the screen in step with
 * the page — so one image reads like someone scrolling the real app.
 *
 * How it works: the outer <section> is taller than the viewport (its
 * height sets how much page scroll the screen scroll takes). The inner
 * block is `position: sticky`, so the phone holds still while the section
 * scrolls. `scrollYProgress` (0 → 1 across the section) maps to a
 * translateY from 0 to -(image height − screen height), measured live so
 * any image length works.
 *
 * With reduced motion on, nothing is pinned or scroll-linked: the phone
 * sits in normal flow and its screen scrolls natively instead.
 *
 * The image should be a mobile comp exported at its real aspect (e.g.
 * 375 or 750px wide, any height). Images no taller than the screen just
 * sit still.
 */
export function PhoneScroll({
  src,
  alt,
  eyebrow,
  heading,
  children,
  side = "right",
  scrollLength = 2.5,
}: {
  src: string
  alt: string
  eyebrow?: string
  heading?: string
  /** Supporting copy shown beside the phone on wide screens, above it on small ones. */
  children?: ReactNode
  /** Which side the phone sits on at `lg` and up. */
  side?: "left" | "right"
  /** Section height in viewport heights. Larger = slower screen scroll. */
  scrollLength?: number
}) {
  const reduceMotion = useReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const [travel, setTravel] = useState(0)

  // Distance the image must move so its bottom meets the screen's bottom.
  useLayoutEffect(() => {
    const screen = screenRef.current
    const img = imgRef.current
    if (!screen || !img) return
    const measure = () => setTravel(Math.max(0, img.offsetHeight - screen.clientHeight))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(screen)
    observer.observe(img)
    return () => observer.disconnect()
  }, [])

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  })
  // A short hold at each end so the top and bottom of the comp both get a beat.
  const rawY = useTransform(scrollYProgress, [0.08, 0.92], [0, -travel], { clamp: true })
  const y = useSpring(rawY, { stiffness: 140, damping: 30, restDelta: 0.5 })

  const hasCopy = Boolean(eyebrow || heading || children)
  const pinned = !reduceMotion

  // Copy renders in two places: beside the pinned phone at lg+, and above
  // the pinned track on small screens (stacked copy + phone would overflow
  // the viewport and break the sticky pin). Hidden copies are display:none,
  // so assistive tech only ever meets one.
  const renderCopy = (className: string) =>
    hasCopy && (
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, ease: ease.out }}
        className={cn("max-w-md flex-col gap-4", className)}
      >
        {eyebrow && (
          <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
            {eyebrow}
          </p>
        )}
        {heading && (
          <h3 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
            {heading}
          </h3>
        )}
        {children && <div className="flex flex-col gap-4 text-lg leading-relaxed">{children}</div>}
      </motion.div>
    )

  const phone = (
    <div className={cn("flex justify-center", side === "left" ? "lg:order-1" : "lg:order-2")}>
      {/* Device body. Height is viewport-driven so the whole phone always fits
          while pinned; width follows from the aspect ratio. */}
      <div
        className="relative aspect-[9/19.5] h-[min(84svh,760px)] rounded-[3rem] bg-neutral-900 p-[0.7rem] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.45),inset_0_0_0_1.5px_rgba(255,255,255,0.08)] ring-1 ring-black/40"
      >
        {/* Side buttons */}
        <span aria-hidden className="absolute -left-[3px] top-[18%] h-[6%] w-[3px] rounded-l bg-neutral-800" />
        <span aria-hidden className="absolute -left-[3px] top-[27%] h-[9%] w-[3px] rounded-l bg-neutral-800" />
        <span aria-hidden className="absolute -right-[3px] top-[24%] h-[13%] w-[3px] rounded-r bg-neutral-800" />

        <div
          ref={screenRef}
          tabIndex={pinned ? undefined : 0}
          aria-label={pinned ? undefined : `${alt} (scrollable)`}
          className={cn(
            "relative h-full w-full overflow-hidden rounded-[2.4rem] bg-white",
            !pinned && "overflow-y-auto overscroll-contain"
          )}
        >
          {/* Dynamic island */}
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[1.4%] z-10 h-[3.6%] w-[30%] -translate-x-1/2 rounded-full bg-neutral-900"
          />
          {pinned ? (
            <motion.img
              ref={imgRef}
              src={src}
              alt={alt}
              style={{ y }}
              loading="lazy"
              decoding="async"
              className="block w-full will-change-transform"
            />
          ) : (
            <img ref={imgRef} src={src} alt={alt} loading="lazy" className="block w-full" />
          )}
        </div>
      </div>
    </div>
  )

  return (
    <section className="relative">
      {renderCopy("mx-auto flex px-[var(--page-x)] pt-24 lg:hidden")}
      <div
        ref={trackRef}
        className="relative"
        style={pinned ? { height: `${scrollLength * 100}svh` } : undefined}
      >
        <div
          className={cn(
            "mx-auto grid max-w-6xl items-center gap-20 px-[var(--page-x)]",
            hasCopy && "lg:grid-cols-2",
            pinned ? "sticky top-0 h-svh" : "py-16 lg:py-24"
          )}
        >
          {renderCopy(cn("hidden lg:flex", side === "left" ? "lg:order-2" : "lg:order-1"))}
          {phone}
        </div>
      </div>
    </section>
  )
}
