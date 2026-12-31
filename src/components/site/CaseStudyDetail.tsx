import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { motion } from "motion/react"
import { ease, rise } from "@/lib/motion"
import { CaseStudyIntro } from "@/components/site/CaseStudyIntro"
import { CaseStudyMedia } from "@/components/site/CaseStudyMedia"
import { CaseStudyProse, InlineMarkdown } from "@/components/site/CaseStudyProse"
import { GridLines } from "@/components/site/GridLines"
import { PhoneScroll } from "@/components/site/PhoneScroll"
import { ScrollHighlight } from "@/components/site/ScrollText"
import { getCaseStudyLayout } from "@/lib/case-study"
import { getNextCaseStudyPath } from "@/lib/content"
import { cn } from "@/lib/utils"
import type { CaseStudy } from "@/lib/types"

const EYEBROW = "text-xs font-medium uppercase leading-[1.2] tracking-[0.18em] text-muted-foreground"
const BAND = "bg-gradient-to-b from-background to-surface"

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: ease.out },
} as const

/** The cover, standing on a soft band that it runs off the bottom of. */
function Figure({ caseStudy }: { caseStudy: CaseStudy }) {
  const isLogo = /logo\.(png|svg)$/i.test(caseStudy.coverImageUrl)

  return (
    <motion.div {...rise(0.55)} className={cn("px-page pt-12", BAND)}>
      <div
        className={cn(
          "mx-auto aspect-[1120/705] w-full max-w-[1120px] overflow-hidden rounded-t-xl shadow-[0_4px_12px_rgba(0,0,0,0.15)]",
          isLogo && "bg-white"
        )}
      >
        <img
          src={caseStudy.coverImageUrl}
          alt={caseStudy.name}
          className={cn("h-full w-full", isLogo ? "object-contain" : "object-cover")}
          style={{ objectPosition: caseStudy.coverPosition ?? (isLogo ? "center" : "top") }}
        />
      </div>
    </motion.div>
  )
}

/** Full case study layout: intro, cover, executive summary, numbered
 *  sections with their images, then outcome and the next case study. Shared
 *  by the public /work/:slug route and the password-gated private demo route
 *  so both stay visually identical. */
export function CaseStudyDetail({
  caseStudy,
  banner,
}: {
  caseStudy: CaseStudy
  banner?: ReactNode
}) {
  const { summary, sections, outcome } = getCaseStudyLayout(caseStudy)
  const stats = caseStudy.stats ?? []
  const nextPath = getNextCaseStudyPath(caseStudy.slug)

  return (
    <>
      {banner}
      <CaseStudyIntro caseStudy={caseStudy} extendGridUnderHeader={!banner} />

      {caseStudy.coverImageUrl && <Figure caseStudy={caseStudy} />}

      {summary && (
        <section className="relative px-page py-20 lg:py-[120px]">
          <GridLines inset />
          <div className="relative">
            <h2 className={EYEBROW}>Executive summary</h2>
            <ScrollHighlight
              as="p"
              text={summary}
              className="mt-7 max-w-[1100px] font-display text-[clamp(1.75rem,3.125vw,2.8125rem)] font-semibold leading-[1.12] tracking-[-0.02em]"
            />
          </div>
        </section>
      )}

      {sections.length > 0 && (
        <div className="relative">
          <GridLines inset />
          {sections.map((section, i) => (
            <section key={section.heading} className="relative flex flex-col gap-2.5 px-page pb-8">
              <div className="grid items-start gap-6 border-t border-foreground pt-12 pb-8 lg:grid-cols-2 lg:gap-8">
                {/* Holds its place while a long body scrolls past. */}
                <div className="flex flex-col gap-3 tracking-[-0.02em] lg:sticky lg:top-28">
                  <p
                    aria-hidden="true"
                    className="font-display text-[1.75rem] font-semibold leading-[1.2] text-muted-foreground"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h2 className="font-display text-[clamp(2.5rem,4.45vw,4rem)] font-bold leading-none">
                    {section.heading}
                  </h2>
                </div>
                <motion.div {...reveal}>
                  <CaseStudyProse text={section.body} />
                </motion.div>
              </div>
              <CaseStudyMedia images={section.images} label={`${caseStudy.name}: ${section.heading}`} />
            </section>
          ))}
        </div>
      )}

      {caseStudy.mobileScreens?.map((screen, i) => (
        <PhoneScroll
          key={screen.src}
          src={screen.src}
          alt={screen.heading ? `${caseStudy.name}: ${screen.heading}` : `${caseStudy.name} mobile design`}
          eyebrow={screen.heading ? "Mobile" : undefined}
          heading={screen.heading}
          side={i % 2 === 0 ? "right" : "left"}
        >
          {screen.body && <p>{screen.body}</p>}
        </PhoneScroll>
      ))}

      <section className={cn("px-page py-12", BAND)}>
        {outcome.statement && (
          <>
            <h2 className={EYEBROW}>Outcome &amp; impact</h2>
            <motion.p
              {...reveal}
              className="mt-8 max-w-[1100px] font-display text-[clamp(1.75rem,3.125vw,2.8125rem)] font-semibold leading-[1.12] tracking-[-0.02em]"
            >
              <InlineMarkdown text={outcome.statement} />
            </motion.p>
            {outcome.detail && <CaseStudyProse text={outcome.detail} className="mt-10 max-w-2xl" />}
          </>
        )}

        {stats.length > 0 && (
          <motion.ul {...reveal} className="grid gap-12 py-[72px] md:grid-cols-3 md:gap-8">
            {stats.map((stat) => (
              <li key={stat.label} className="flex flex-col items-center gap-3 pt-6 text-center">
                <span className="font-display text-[clamp(4.5rem,9.7vw,8.75rem)] font-bold leading-[0.9] tracking-[-0.05em] text-accent">
                  {stat.value}
                </span>
                <span className="text-base font-semibold uppercase leading-[1.1] tracking-[-0.03em] opacity-80">
                  {stat.label}
                </span>
              </li>
            ))}
          </motion.ul>
        )}

        <div className={cn("border-t border-foreground pt-12", stats.length === 0 && "mt-[72px]")}>
          <Link
            to={nextPath}
            className="link-grow pb-1 text-[15px] font-semibold uppercase leading-none tracking-[-0.02em]"
          >
            Next case study <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  )
}
