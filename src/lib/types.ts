export type Pillar =
  | "AI Healthcare"
  | "Experience-Led Strategy"
  | "Legacy Modernization"
  | "Craft"

export type ContentFlag = "Both" | "Portfolio" | "LinkedIn" | "Archive" | ""

export interface CaseStudySection {
  heading: string
  body: string
  /** Images shown under this section. Without them, sections share the
   *  gallery (see lib/case-study). */
  images?: string[]
}

/** A large figure in the Outcome & Impact band, e.g. "6" / "person team". */
export interface CaseStudyStat {
  value: string
  label: string
}

/** A full-length mobile comp shown scrolling inside a phone frame
 *  (see components/site/PhoneScroll). */
export interface MobileScreen {
  src: string
  heading?: string
  body?: string
}

export interface CaseStudy {
  slug: string
  name: string
  agency: string
  client: string
  roleTitle: string
  timeline: string
  team: string
  pillars: Pillar[]
  priority: "High" | "Medium" | "Low"
  contentFlag: ContentFlag
  featured: boolean
  status: string
  dek: string
  outcomeHeadline: string
  coverImageUrl: string
  /** object-fit for the cover in editorial rows. Defaults to "contain" for
   *  logo images (…logo.png/svg) and "cover" for everything else. */
  coverFit?: "cover" | "contain"
  /** object-position for the cover, e.g. "top". Defaults to "center". */
  coverPosition?: string
  gallery: string[]
  /** Optional scroll-driven phone showcases, rendered after the narrative.
   *  Notion "Mobile Screens" property: one per line, `path | heading | body`
   *  (heading and body optional). */
  mobileScreens?: MobileScreen[]
  /** Optional outcome figures, three reads best. Notion "Stats" property:
   *  one per line, `value | label`. */
  stats?: CaseStudyStat[]
  /** Parsed from the Notion page body — one entry per H2 section
   *  (Executive Summary, Context, Your Role, Key Insights, Design
   *  Decisions, Visual Evidence, Outcome & Impact). See
   *  scripts/fetch-notion-content.mjs. */
  sections: CaseStudySection[]
  order: number
  published: boolean
}

export interface SiteContentMap {
  [key: string]: string
}

export interface SiteData {
  caseStudies: CaseStudy[]
  content: SiteContentMap
}
