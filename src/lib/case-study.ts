import type { CaseStudy, CaseStudySection } from "@/lib/types"

/** How many images each numbered section takes, in order, as gallery images
 *  are dealt out. Matches the Figma case study: a tall image beside two
 *  stacked, a 2×2, two tall, then one full width. */
const LAYOUT_TARGETS = [3, 4, 2, 1]

const HEADING_LABELS: Record<string, string> = {
  "Your Role": "My role",
  "Key Insights": "Key insights",
  "Design Decisions": "Design decisions",
}

/** Splits the gallery across `sectionCount` sections, keeping gallery order.
 *  Every section gets one image before any gets a second; anything past the
 *  targets goes to the last section. */
function dealImages(gallery: string[], sectionCount: number): string[][] {
  if (sectionCount === 0) return []
  const counts = Array<number>(sectionCount).fill(0)
  let remaining = gallery.length
  for (let pass = 1; remaining > 0 && pass <= Math.max(...LAYOUT_TARGETS); pass++) {
    for (let i = 0; i < sectionCount && remaining > 0; i++) {
      if ((LAYOUT_TARGETS[i] ?? 1) >= pass) {
        counts[i]++
        remaining--
      }
    }
  }
  counts[sectionCount - 1] += remaining

  let start = 0
  return counts.map((count) => gallery.slice(start, (start += count)))
}

/** Sorts a case study's Notion sections into the parts of the page layout. */
export function getCaseStudyLayout(caseStudy: CaseStudy) {
  const find = (heading: string) =>
    caseStudy.sections.find((s) => s.heading.toLowerCase() === heading)
  const summary = find("executive summary")
  const outcome = find("outcome & impact")
  // "Visual Evidence" only describes the imagery, which now sits in the
  // sections themselves.
  const evidence = find("visual evidence")
  const narrative: CaseStudySection[] = caseStudy.sections.filter(
    (s) => s !== summary && s !== outcome && s !== evidence
  )

  // Sections with their own `images` keep them; the rest share the gallery.
  const open = narrative.filter((s) => !s.images?.length)
  // The cover already leads the page, so it isn't repeated below.
  const taken = new Set([caseStudy.coverImageUrl, ...narrative.flatMap((s) => s.images ?? [])])
  const dealt = dealImages(
    caseStudy.gallery.filter((src) => !taken.has(src)),
    open.length
  )

  // The summary opens with a "Role · Company · Dates" line that the meta bar
  // already covers.
  const summaryParagraphs = (summary?.body ?? "").split(/\n\n+/).filter(Boolean)
  if (summaryParagraphs.length > 1 && summaryParagraphs[0].includes(" · ")) {
    summaryParagraphs.shift()
  }

  const [statement = "", ...detail] = (outcome?.body ?? "").split(/\n\n+/).filter(Boolean)

  return {
    summary: summaryParagraphs.join(" "),
    sections: narrative.map((section) => ({
      heading: HEADING_LABELS[section.heading] ?? section.heading,
      body: section.body,
      images: section.images?.length ? section.images : (dealt[open.indexOf(section)] ?? []),
    })),
    outcome: { statement, detail: detail.join("\n\n") },
  }
}
