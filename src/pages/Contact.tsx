import { Hero } from "@/components/site/Hero"
import { Button } from "@/components/ui/button"
import { CopyEmail } from "@/components/site/CopyEmail"
import { getContent } from "@/lib/content"

export function Contact() {
  const email = getContent("contact.email", "natewalshdesign@gmail.com")
  const linkedin = getContent("contact.linkedin", "https://www.linkedin.com/in/natewalsh")
  const location = getContent("contact.location", "Minneapolis, MN")

  return (
    <Hero
      eyebrow="Contact"
      headline="Let's talk about experience-led strategy."
      subhead={`Based in ${location}. Fastest way to reach me is email or LinkedIn.`}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-4">
          <Button asChild size="lg">
            <a href={`mailto:${email}`}>Email</a>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href={linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </Button>
        </div>
        <CopyEmail email={email} />
      </div>
    </Hero>
  )
}
