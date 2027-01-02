import { useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { Hero } from "@/components/site/Hero"
import { CaseStudyDetail } from "@/components/site/CaseStudyDetail"
import { getPrivateCaseStudy } from "@/lib/content"

/** Keeps this route out of search indexes for as long as it's mounted —
 *  client demos are open to visitors but shouldn't be indexed. */
function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement("meta")
    meta.name = "robots"
    meta.content = "noindex, nofollow"
    document.head.appendChild(meta)
    return () => {
      document.head.removeChild(meta)
    }
  }, [])
}

export function PrivateCaseStudy() {
  useNoIndex()
  const { slug } = useParams<{ slug: string }>()
  const caseStudy = slug ? getPrivateCaseStudy(slug) : undefined

  if (!caseStudy) {
    return (
      <Hero eyebrow="Work" headline="Demo not found.">
        <Link to="/work" className="text-sm underline">
          Back to work
        </Link>
      </Hero>
    )
  }

  return <CaseStudyDetail caseStudy={caseStudy} />
}
