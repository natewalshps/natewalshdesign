import { motion } from "motion/react"
import { GridLines } from "@/components/site/GridLines"
import { WordReveal } from "@/components/site/ScrollText"
import { rise } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { CaseStudy } from "@/lib/types"

/** Top of a case study: eyebrow, oversized title, dek in the right half and
 *  the ruled meta bar, over the eight-column grid. */
export function CaseStudyIntro({
  caseStudy,
  extendGridUnderHeader = true,
}: {
  caseStudy: CaseStudy
  /** Run the grid up behind the fixed header. Off when something sits above. */
  extendGridUnderHeader?: boolean
}) {
  const eyebrow = [caseStudy.client, ...caseStudy.pillars].filter(Boolean).join(" · ")
  const meta = [
    ["Role", caseStudy.roleTitle],
    ["Timeline", caseStudy.timeline],
    ["Team", caseStudy.team],
    ["Client", caseStudy.client],
  ].filter(([, value]) => value)

  return (
    <>
      <section className="relative px-page pt-12 pb-8 sm:pt-[72px]">
        <GridLines inset className={cn(extendGridUnderHeader && "-top-[86px]")} />
        <div className="relative">
          <motion.div {...rise(0, 8)} className="flex items-center gap-2">
            <span aria-hidden="true" className="h-5 w-1 shrink-0 bg-signal" />
            <p className="text-xs font-medium leading-[1.1] tracking-[-0.03em] text-muted-foreground">
              {eyebrow}
            </p>
          </motion.div>
          <WordReveal
            as="h1"
            text={caseStudy.name}
            trigger="mount"
            keepLeading
            delay={0.1}
            className="mt-8 font-display text-[clamp(3rem,8.333vw,7.5rem)] font-semibold leading-none tracking-[-0.04em]"
          />
          {caseStudy.dek && (
            <motion.p
              {...rise(0.35)}
              className="py-6 font-display text-[clamp(1.25rem,2vw,1.75rem)] font-semibold leading-[1.2] tracking-[-0.015em] lg:ml-auto lg:w-1/2"
            >
              {caseStudy.dek}
            </motion.p>
          )}
        </div>
      </section>

      {meta.length > 0 && (
        <motion.div {...rise(0.45)} className="px-page pb-12">
          <dl className="flex flex-wrap border-b border-foreground">
            {meta.map(([label, value]) => (
              <div
                key={label}
                className="min-w-0 grow basis-1/2 border-t border-foreground pt-5 pr-6 pb-6 lg:basis-0"
              >
                <dt className="font-mono text-[10px] uppercase leading-[1.2] tracking-[0.02em] text-muted-foreground">
                  {label}
                </dt>
                <dd className="mt-2 text-base leading-[1.6]">{value}</dd>
              </div>
            ))}
          </dl>
        </motion.div>
      )}
    </>
  )
}
