import { motion } from "motion/react"
import { ease } from "@/lib/motion"
import { cn } from "@/lib/utils"

const TALL = "aspect-[672/1040]"
const HALF = "aspect-[672/500]"

function Frame({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: ease.out }}
      className={cn("relative overflow-hidden bg-secondary", className)}
    >
      {/* Top-anchored: full-page comps lead with their most telling screen. */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
    </motion.div>
  )
}

/** The images under a case study section. The count picks the layout:
 *  1 full width, 2 tall side by side, 3 tall beside two stacked, 4 a 2×2.
 *  More than four continue as another block below. */
export function CaseStudyMedia({ images, label }: { images: string[]; label: string }) {
  if (images.length === 0) return null

  const groups: string[][] = []
  for (let i = 0; i < images.length; i += 4) groups.push(images.slice(i, i + 4))

  return (
    <div className="mx-auto flex w-full max-w-[1800px] flex-col gap-4 sm:gap-8">
      {groups.map((group, g) => {
        const alt = (i: number) => `${label}, image ${g * 4 + i + 1}`

        if (group.length === 1) {
          return <Frame key={group[0]} src={group[0]} alt={alt(0)} className="aspect-[1376/1040]" />
        }
        if (group.length === 3) {
          return (
            <div key={group[0]} className="grid gap-4 sm:grid-cols-2 sm:gap-8">
              <Frame src={group[0]} alt={alt(0)} className={TALL} />
              {/* Stretches to the tall image's height; the pair shares it. */}
              <div className="grid gap-4 sm:grid-rows-2 sm:gap-8">
                <Frame src={group[1]} alt={alt(1)} className="max-sm:aspect-[672/500]" />
                <Frame src={group[2]} alt={alt(2)} className="max-sm:aspect-[672/500]" />
              </div>
            </div>
          )
        }
        return (
          <div key={group[0]} className="grid gap-4 sm:grid-cols-2 sm:gap-8">
            {group.map((src, i) => (
              <Frame key={src} src={src} alt={alt(i)} className={group.length === 2 ? TALL : HALF} />
            ))}
          </div>
        )
      })}
    </div>
  )
}
