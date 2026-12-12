import { NavLink, useLocation } from "react-router-dom"
import { motion, useReducedMotion, type Variants } from "motion/react"
import { getContent } from "@/lib/content"
import { duration, ease } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Logo } from "@/components/site/Logo"
import { WordReveal } from "@/components/site/ScrollText"

const NAV = [
  { to: "/work", label: "Work" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
]

/** Columns and bottom row rise in one after another as the footer scrolls in.
 *  Ported from SmoothUI footer-1's staggered whileInView, on our curves. */
const group: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.08 } },
}
const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: ease.out } },
}

function Label({ children }: { children: string }) {
  return (
    <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
      {children}
    </p>
  )
}

/**
 * Editorial footer: a near-black closing band that bookends the Home hero.
 * It sets `.dark` so every token flips inside it and no color is hard-coded.
 *
 * - "Let's talk" CTA: oversized display headline (WordReveal, same as
 *   "Selected work"), a one-line pitch and the email as the primary action.
 *   Hidden on /contact, where it would repeat the page.
 * - Navigate / Connect / Based in columns.
 * - Copyright, monogram, back to top.
 *
 * Motion is ported from SmoothUI footer-1/footer-4 and cta-1 (whileInView
 * entrances, underline-grow link hover), not installed: those blocks depend
 * on @smoothui/tokens. See docs/smoothui-migration-plan.md, Phase 2.
 * Copy comes from Notion via getContent; the strings here are fallbacks.
 */
export function Footer() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const showCta = pathname !== "/contact"

  const email = getContent("contact.email", "natewalshdesign@gmail.com")
  const linkedin = getContent("contact.linkedin", "https://www.linkedin.com/in/natewalsh")
  const location = getContent("contact.location", "Minneapolis, MN")
  const eyebrow = getContent("footer.cta.eyebrow", "Next step")
  const headline = getContent("footer.cta.headline", "Let's talk.")
  const pitch = getContent(
    "footer.cta.subhead",
    "Hiring for creative leadership in health tech, or need a partner on a complex platform? I'd like to hear about it."
  )

  const reveal = {
    initial: reduce ? false : ("hidden" as const),
    whileInView: "shown" as const,
    // `amount`, not a negative bottom margin: the last row sits at the very
    // bottom of the page and would never cross a margin-shrunk viewport.
    viewport: { once: true, amount: 0.25 },
  }

  const backToTop = () =>
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })

  return (
    <footer className="dark bg-background text-foreground">
      {showCta && (
        <section aria-label="Get in touch" className="border-b border-foreground/10 px-page pb-[10vh] pt-[14vh]">
          <motion.p
            {...reveal}
            variants={item}
            className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
          >
            <span aria-hidden="true" className="text-accent">•</span>
            {eyebrow}
          </motion.p>

          <WordReveal
            as="h2"
            text={headline}
            className="font-display text-[clamp(3.75rem,14vw,13rem)] font-bold uppercase leading-[0.85] tracking-[-0.055em]"
          />

          <motion.div
            {...reveal}
            variants={group}
            className="mt-[8vh] grid gap-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end"
          >
            <motion.p variants={item} className="max-w-[38ch] text-lg leading-relaxed text-muted-foreground sm:text-xl">
              {pitch}
            </motion.p>
            <motion.a
              variants={item}
              href={`mailto:${email}`}
              className="link-grow group inline-flex max-w-full flex-wrap items-baseline gap-x-3 justify-self-start pb-1 font-display text-[clamp(1.25rem,5.2vw,3.25rem)] font-semibold leading-none tracking-[-0.035em] [--link-line:var(--accent)] [--link-thickness:2px] md:justify-self-end"
            >
              {email}
              <span
                aria-hidden="true"
                className="text-accent transition-transform duration-500 ease-standard group-hover:-translate-y-1 group-hover:translate-x-1 motion-reduce:transition-none"
              >
                ↗
              </span>
            </motion.a>
          </motion.div>
        </section>
      )}

      <motion.div
        {...reveal}
        variants={group}
        className={cn("grid grid-cols-2 gap-x-6 gap-y-10 px-page sm:grid-cols-3", showCta ? "py-16" : "pb-16 pt-20")}
      >
        <motion.nav variants={item} aria-label="Footer">
          <Label>Navigate</Label>
          <ul className="flex flex-col gap-2 text-base">
            {NAV.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className={({ isActive }) =>
                    cn("link-grow", isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground")
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </motion.nav>

        <motion.div variants={item}>
          <Label>Connect</Label>
          <ul className="flex flex-col gap-2 text-base">
            <li>
              <a href={`mailto:${email}`} className="link-grow text-muted-foreground hover:text-foreground">
                Email
              </a>
            </li>
            <li>
              <a href={linkedin} target="_blank" rel="noreferrer" className="link-grow text-muted-foreground hover:text-foreground">
                LinkedIn<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </motion.div>

        <motion.div variants={item}>
          <Label>Based in</Label>
          <p className="text-base text-muted-foreground">{location}</p>
        </motion.div>
      </motion.div>

      <motion.div
        {...reveal}
        variants={item}
        transition={{ duration: duration.base, ease: ease.out }}
        className="flex items-center justify-between gap-6 border-t border-foreground/10 px-page py-6 text-sm text-muted-foreground"
      >
        <p>&copy; {new Date().getFullYear()} Nathan Walsh</p>
        <Logo className="hidden h-4 w-auto text-foreground/40 sm:block" />
        <button
          type="button"
          onClick={backToTop}
          className="roll cursor-pointer font-semibold uppercase tracking-[-0.01em] hover:text-foreground"
        >
          <span>Back to top ↑</span>
          <span aria-hidden="true">Back to top ↑</span>
        </button>
      </motion.div>
    </footer>
  )
}
